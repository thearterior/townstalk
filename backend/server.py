"""Town's Talk backend — local business directory for Tricity."""
import os
import uuid
import logging
from pathlib import Path
from datetime import datetime, timezone, timedelta
from typing import List, Optional

from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Header, Query, Response, Request, Cookie
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
import requests

from seed_data import get_seed_businesses, get_seed_reviews, STORIES
from storage import init_storage, put_object, get_object, APP_NAME

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

app = FastAPI(title="Town's Talk API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ============= Models =============
def now_iso():
    return datetime.now(timezone.utc).isoformat()


class User(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    city: Optional[str] = "Chandigarh"
    created_at: str


class Product(BaseModel):
    name: str
    price: str
    image: Optional[str] = None


class Business(BaseModel):
    id: str
    name: str
    category: str
    category_icon: Optional[str] = None
    owner_name: str
    owner_initials: str
    owner_user_id: Optional[str] = None
    rating: float = 0
    review_count: int = 0
    description: str = ""
    city: str
    sector: Optional[str] = ""
    address: str
    phone: str
    whatsapp: Optional[str] = ""
    timing: str = ""
    verified: bool = False
    featured: bool = False
    trending: bool = False
    is_new: bool = False
    images: List[str] = []
    products: List[Product] = []
    like_count: int = 0
    created_at: str


class BusinessCreate(BaseModel):
    name: str
    category: str
    description: str = ""
    city: str
    sector: Optional[str] = ""
    address: str
    phone: str
    whatsapp: Optional[str] = ""
    timing: str = ""
    images: List[str] = []
    products: List[Product] = []


class Review(BaseModel):
    id: str
    business_id: str
    user_id: Optional[str] = None
    user_name: str
    rating: int
    text: str
    date_label: str = "just now"
    created_at: str


class ReviewCreate(BaseModel):
    business_id: str
    rating: int
    text: str


class Requirement(BaseModel):
    id: str
    user_id: Optional[str]
    user_name: str
    type: str  # "looking" | "offering"
    title: str
    category: str
    description: str
    budget: Optional[str] = ""
    city: str
    created_at: str


class RequirementCreate(BaseModel):
    type: str
    title: str
    category: str
    description: str
    budget: Optional[str] = ""
    city: str


class Message(BaseModel):
    id: str
    from_user_id: str
    to_user_id: str
    text: str
    created_at: str
    read: bool = False


class MessageCreate(BaseModel):
    to_user_id: str
    text: str


class LocationUpdate(BaseModel):
    lat: float
    lng: float


# ============= Geolocation =============
import math

def haversine_km(lat1, lng1, lat2, lng2):
    R = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp/2)**2 + math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return 2 * R * math.asin(math.sqrt(a))


# ============= Auth Helpers =============
async def get_current_user(
    request: Request,
    session_token: Optional[str] = Cookie(None),
    authorization: Optional[str] = Header(None),
) -> Optional[dict]:
    token = session_token
    if not token and authorization and authorization.startswith("Bearer "):
        token = authorization.split(" ", 1)[1]
    if not token:
        return None
    sess = await db.user_sessions.find_one({"session_token": token}, {"_id": 0})
    if not sess:
        return None
    expires_at = sess.get("expires_at")
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at and expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at and expires_at < datetime.now(timezone.utc):
        return None
    user = await db.users.find_one({"user_id": sess["user_id"]}, {"_id": 0})
    return user


async def require_user(request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    user = await get_current_user(request, session_token, authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user


# ============= Auth Routes =============
@api_router.post("/auth/session")
async def auth_session(request: Request, response: Response):
    """Exchange session_id from Emergent Auth for a session_token cookie."""
    body = await request.json()
    session_id = body.get("session_id")
    if not session_id:
        raise HTTPException(400, "session_id required")
    r = requests.get(
        "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
        headers={"X-Session-ID": session_id},
        timeout=30,
    )
    if r.status_code != 200:
        raise HTTPException(401, "Invalid session_id")
    data = r.json()
    email = data["email"]
    existing = await db.users.find_one({"email": email}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": data["name"], "picture": data.get("picture")}},
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({
            "user_id": user_id,
            "email": email,
            "name": data["name"],
            "picture": data.get("picture"),
            "city": "Chandigarh",
            "created_at": now_iso(),
        })
    session_token = data["session_token"]
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": expires_at.isoformat(),
        "created_at": now_iso(),
    })
    response.set_cookie(
        key="session_token", value=session_token,
        httponly=True, secure=True, samesite="none", path="/",
        max_age=7 * 24 * 60 * 60,
    )
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return {"user": user, "session_token": session_token}


@api_router.get("/auth/me")
async def auth_me(user: dict = None, request: Request = None, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Not authenticated")
    return u


@api_router.post("/auth/logout")
async def auth_logout(response: Response, session_token: Optional[str] = Cookie(None)):
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie("session_token", path="/")
    return {"ok": True}


# ============= Businesses =============
@api_router.get("/businesses")
async def list_businesses(
    city: Optional[str] = None,
    category: Optional[str] = None,
    filter: Optional[str] = None,  # verified|nearby|new|trending|all
    q: Optional[str] = None,
):
    query = {}
    if city and city != "all":
        query["city"] = city
    if category and category != "all":
        query["category"] = category
    if filter == "verified":
        query["verified"] = True
    elif filter == "new":
        query["is_new"] = True
    elif filter == "trending":
        query["trending"] = True
    if q:
        query["$or"] = [
            {"name": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}},
            {"category": {"$regex": q, "$options": "i"}},
        ]
    docs = await db.businesses.find(query, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs


@api_router.get("/businesses/{biz_id}")
async def get_business(biz_id: str):
    doc = await db.businesses.find_one({"id": biz_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Business not found")
    return doc


@api_router.post("/businesses")
async def create_business(body: BusinessCreate, user: dict = None, request: Request = None, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Login required to add business")
    initials = "".join([p[0].upper() for p in u["name"].split()[:2]]) or "TT"
    doc = {
        "id": f"biz_{uuid.uuid4().hex[:10]}",
        **body.model_dump(),
        "owner_user_id": u["user_id"],
        "owner_name": u["name"],
        "owner_initials": initials,
        "category_icon": "Store",
        "rating": 0,
        "review_count": 0,
        "verified": False,
        "featured": False,
        "trending": False,
        "is_new": True,
        "like_count": 0,
        "created_at": now_iso(),
    }
    await db.businesses.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api_router.post("/businesses/{biz_id}/like")
async def like_business(biz_id: str, request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Login required")
    user_id = u["user_id"]
    existing = await db.business_likes.find_one({"business_id": biz_id, "user_id": user_id})
    if existing:
        await db.business_likes.delete_one({"_id": existing["_id"]})
        await db.businesses.update_one({"id": biz_id}, {"$inc": {"like_count": -1}})
        return {"liked": False}
    await db.business_likes.insert_one({
        "business_id": biz_id, "user_id": user_id, "created_at": now_iso(),
    })
    await db.businesses.update_one({"id": biz_id}, {"$inc": {"like_count": 1}})
    return {"liked": True}


@api_router.get("/businesses/{biz_id}/likes")
async def my_like(biz_id: str, request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        return {"liked": False}
    e = await db.business_likes.find_one({"business_id": biz_id, "user_id": u["user_id"]})
    return {"liked": bool(e)}


@api_router.post("/businesses/{biz_id}/bookmark")
async def bookmark(biz_id: str, request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Login required")
    existing = await db.bookmarks.find_one({"business_id": biz_id, "user_id": u["user_id"]})
    if existing:
        await db.bookmarks.delete_one({"_id": existing["_id"]})
        return {"bookmarked": False}
    await db.bookmarks.insert_one({
        "business_id": biz_id, "user_id": u["user_id"], "created_at": now_iso(),
    })
    return {"bookmarked": True}


# ============= Reviews =============
@api_router.get("/reviews")
async def list_reviews(business_id: str):
    docs = await db.reviews.find({"business_id": business_id}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return docs


@api_router.post("/reviews")
async def create_review(body: ReviewCreate, request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Login required")
    doc = {
        "id": f"rev_{uuid.uuid4().hex[:10]}",
        "business_id": body.business_id,
        "user_id": u["user_id"],
        "user_name": u["name"],
        "rating": body.rating,
        "text": body.text,
        "date_label": "just now",
        "created_at": now_iso(),
    }
    await db.reviews.insert_one(doc)
    # Update review_count and avg rating
    revs = await db.reviews.find({"business_id": body.business_id}).to_list(500)
    if revs:
        avg = sum(r["rating"] for r in revs) / len(revs)
        await db.businesses.update_one(
            {"id": body.business_id},
            {"$set": {"rating": round(avg, 1), "review_count": len(revs)}},
        )
    doc.pop("_id", None)
    return doc


# ============= Requirements =============
@api_router.get("/requirements")
async def list_reqs(city: Optional[str] = None):
    q = {}
    if city and city != "all":
        q["city"] = city
    docs = await db.requirements.find(q, {"_id": 0}).sort("created_at", -1).to_list(100)
    return docs


@api_router.post("/requirements")
async def create_req(body: RequirementCreate, request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Login required")
    doc = {
        "id": f"req_{uuid.uuid4().hex[:10]}",
        "user_id": u["user_id"],
        "user_name": u["name"],
        **body.model_dump(),
        "created_at": now_iso(),
    }
    await db.requirements.insert_one(doc)
    doc.pop("_id", None)
    return doc


# ============= Messages =============
@api_router.get("/messages/unread-count")
async def unread_count(request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        return {"count": 0}
    c = await db.messages.count_documents({"to_user_id": u["user_id"], "read": False})
    return {"count": c}


@api_router.get("/messages/threads")
async def threads(request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Login required")
    uid = u["user_id"]
    # find all distinct counterparts
    msgs = await db.messages.find(
        {"$or": [{"from_user_id": uid}, {"to_user_id": uid}]},
        {"_id": 0},
    ).sort("created_at", -1).to_list(500)
    seen = {}
    for m in msgs:
        other = m["to_user_id"] if m["from_user_id"] == uid else m["from_user_id"]
        if other not in seen:
            seen[other] = m
    threads = []
    for other_id, last in seen.items():
        other = await db.users.find_one({"user_id": other_id}, {"_id": 0})
        if other:
            threads.append({"user": other, "last_message": last})
    return threads


@api_router.post("/messages/{other_user_id}/read")
async def mark_read(other_user_id: str, request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Login required")
    result = await db.messages.update_many(
        {"from_user_id": other_user_id, "to_user_id": u["user_id"], "read": False},
        {"$set": {"read": True}},
    )
    return {"marked": result.modified_count}


@api_router.get("/messages/{other_user_id}")
async def get_messages(other_user_id: str, request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Login required")
    uid = u["user_id"]
    docs = await db.messages.find(
        {"$or": [
            {"from_user_id": uid, "to_user_id": other_user_id},
            {"from_user_id": other_user_id, "to_user_id": uid},
        ]},
        {"_id": 0},
    ).sort("created_at", 1).to_list(500)
    return docs


@api_router.post("/messages")
async def send_message(body: MessageCreate, request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Login required")
    doc = {
        "id": f"msg_{uuid.uuid4().hex[:10]}",
        "from_user_id": u["user_id"],
        "to_user_id": body.to_user_id,
        "text": body.text,
        "created_at": now_iso(),
        "read": False,
    }
    await db.messages.insert_one(doc)
    doc.pop("_id", None)
    return doc


# ============= Upload =============
@api_router.post("/upload")
async def upload_image(file: UploadFile = File(...), request: Request = None, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Login required")
    ext = (file.filename.split(".")[-1] if "." in file.filename else "bin").lower()
    path = f"{APP_NAME}/uploads/{u['user_id']}/{uuid.uuid4().hex}.{ext}"
    data = await file.read()
    content_type = file.content_type or "application/octet-stream"
    result = put_object(path, data, content_type)
    await db.files.insert_one({
        "id": str(uuid.uuid4()),
        "storage_path": result["path"],
        "original_filename": file.filename,
        "content_type": content_type,
        "size": result.get("size", len(data)),
        "user_id": u["user_id"],
        "is_deleted": False,
        "created_at": now_iso(),
    })
    return {"path": result["path"], "url": f"/api/files/{result['path']}"}


@api_router.get("/files/{path:path}")
async def download_file(path: str):
    record = await db.files.find_one({"storage_path": path, "is_deleted": False})
    if not record:
        raise HTTPException(404, "File not found")
    data, content_type = get_object(path)
    return Response(content=data, media_type=record.get("content_type", content_type))


# ============= Meta =============
@api_router.post("/location")
async def update_location(body: LocationUpdate, request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        raise HTTPException(401, "Login required")
    await db.users.update_one(
        {"user_id": u["user_id"]},
        {"$set": {"lat": body.lat, "lng": body.lng, "last_active": now_iso()}},
    )
    return {"ok": True}


@api_router.get("/nearby")
async def nearby(radius_km: float = 5.0, request: Request = None, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u or "lat" not in u or "lng" not in u:
        return {"users": [], "businesses": []}
    lat, lng = u["lat"], u["lng"]
    # Active in last 15 mins
    cutoff = (datetime.now(timezone.utc) - timedelta(minutes=15)).isoformat()
    users_docs = await db.users.find(
        {"lat": {"$exists": True}, "last_active": {"$gte": cutoff}, "user_id": {"$ne": u["user_id"]}},
        {"_id": 0, "user_id": 1, "name": 1, "picture": 1, "lat": 1, "lng": 1, "city": 1},
    ).to_list(200)
    nearby_users = []
    for d in users_docs:
        dist = haversine_km(lat, lng, d["lat"], d["lng"])
        if dist <= radius_km:
            d["distance_km"] = round(dist, 2)
            nearby_users.append(d)
    nearby_users.sort(key=lambda x: x["distance_km"])
    return {"users": nearby_users, "my_location": {"lat": lat, "lng": lng}}


@api_router.get("/messages/unread-count")
async def unread_count(request: Request, session_token: Optional[str] = Cookie(None), authorization: Optional[str] = Header(None)):
    u = await get_current_user(request, session_token, authorization)
    if not u:
        return {"count": 0}
    c = await db.messages.count_documents({"to_user_id": u["user_id"], "read": False})
    return {"count": c}


@api_router.get("/stories")
async def stories():
    return STORIES


@api_router.get("/categories")
async def categories():
    return [
        {"name": "Hardware", "icon": "Wrench"},
        {"name": "Furniture", "icon": "Sofa"},
        {"name": "Sanitary", "icon": "ShowerHead"},
        {"name": "Paints", "icon": "Palette"},
        {"name": "Automobile", "icon": "Car"},
        {"name": "Glass & Aluminum", "icon": "Square"},
        {"name": "Stationery", "icon": "Pencil"},
        {"name": "Electrical Services", "icon": "Zap"},
    ]


@api_router.get("/locations")
async def locations():
    return {
        "Chandigarh": ["Sector 17", "Sector 22", "Sector 35", "Sector 43"],
        "Mohali": ["Sector 66", "Sector 70", "Phase 7", "Phase 8"],
        "Panchkula": ["Sector 11", "Sector 20", "Sector 5"],
    }


@api_router.get("/")
async def root():
    return {"app": "Town's Talk", "version": "1.0"}


# ============= Seed =============
async def seed_db():
    count = await db.businesses.count_documents({})
    if count > 0:
        logger.info(f"DB already seeded with {count} businesses, skipping")
        return
    bs = get_seed_businesses()
    await db.businesses.insert_many([{**b} for b in bs])
    # Seed reviews for first 4 businesses
    for b in bs[:6]:
        reviews = get_seed_reviews(b["id"])
        await db.reviews.insert_many(reviews)
    logger.info(f"Seeded {len(bs)} businesses + reviews")


@app.on_event("startup")
async def startup():
    try:
        init_storage()
        logger.info("Storage initialized")
    except Exception as e:
        logger.warning(f"Storage init failed (non-fatal): {e}")
    try:
        await seed_db()
    except Exception as e:
        logger.error(f"Seed failed: {e}")


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
