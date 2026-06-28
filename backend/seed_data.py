"""Seed data for Town's Talk - 8 businesses + reviews."""
import uuid
from datetime import datetime, timezone

UNSPLASH = {
    "hardware": [
        "https://images.pexels.com/photos/11871774/pexels-photo-11871774.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "https://images.pexels.com/photos/20077008/pexels-photo-20077008.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?w=940",
    ],
    "furniture": [
        "https://images.pexels.com/photos/7535062/pexels-photo-7535062.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "https://images.pexels.com/photos/6969830/pexels-photo-6969830.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=940",
    ],
    "sanitary": [
        "https://images.unsplash.com/photo-1742134131017-44d377a611b1?w=940",
        "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=940",
    ],
    "paints": [
        "https://images.pexels.com/photos/34462180/pexels-photo-34462180.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=940",
    ],
    "automobile": [
        "https://images.unsplash.com/photo-1486496572940-2bb2341fdbdf?w=940",
        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=940",
    ],
    "glass": [
        "https://images.unsplash.com/photo-1565793298595-6a879b1d9492?w=940",
        "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=940",
    ],
    "stationery": [
        "https://images.unsplash.com/photo-1568871391794-2b9b4b3a52d4?w=940",
        "https://images.unsplash.com/photo-1497032628192-86f99bcd76bc?w=940",
    ],
    "electrical": [
        "https://images.pexels.com/photos/7867332/pexels-photo-7867332.jpeg",
        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=940",
    ],
}


def _now():
    return datetime.now(timezone.utc).isoformat()


def get_seed_businesses():
    bs = [
        {
            "name": "Sharma Hardware Mart",
            "category": "Hardware",
            "category_icon": "Wrench",
            "owner_name": "Rajesh Sharma",
            "owner_initials": "RS",
            "rating": 4.7,
            "review_count": 142,
            "description": "Trusted hardware supplier for over 25 years. Premium tools, fittings, and construction supplies for contractors and homeowners across Tricity.",
            "city": "Chandigarh",
            "sector": "Sector 22",
            "address": "SCO 142, Sector 22-C, Chandigarh",
            "phone": "+91 98765 43210",
            "whatsapp": "+91 98765 43210",
            "timing": "9:00 AM – 8:30 PM",
            "verified": True,
            "featured": True,
            "trending": False,
            "is_new": False,
            "images": UNSPLASH["hardware"],
            "products": [
                {"name": "Bosch Drill Kit", "price": "₹4,499", "image": UNSPLASH["hardware"][0]},
                {"name": "Stanley Tool Set", "price": "₹2,199", "image": UNSPLASH["hardware"][1]},
                {"name": "Steel Hinges", "price": "₹89", "image": UNSPLASH["hardware"][2]},
            ],
        },
        {
            "name": "Modular Living Furniture",
            "category": "Furniture",
            "category_icon": "Sofa",
            "owner_name": "Priya Malhotra",
            "owner_initials": "PM",
            "rating": 4.9,
            "review_count": 203,
            "description": "Bespoke modular furniture and contemporary home interiors. Free design consultation. Imported veneers and Italian fabrics available on order.",
            "city": "Mohali",
            "sector": "Phase 7",
            "address": "Plot 88, Phase 7 Industrial Area, Mohali",
            "phone": "+91 99887 12345",
            "whatsapp": "+91 99887 12345",
            "timing": "10:00 AM – 9:00 PM",
            "verified": True,
            "featured": True,
            "trending": True,
            "is_new": False,
            "images": UNSPLASH["furniture"],
            "products": [
                {"name": "L-Shape Sofa", "price": "₹54,999", "image": UNSPLASH["furniture"][0]},
                {"name": "Solid Wood Bed", "price": "₹32,500", "image": UNSPLASH["furniture"][1]},
                {"name": "Wardrobe 4-Door", "price": "₹48,000", "image": UNSPLASH["furniture"][2]},
            ],
        },
        {
            "name": "Aqua Sanitary World",
            "category": "Sanitary",
            "category_icon": "ShowerHead",
            "owner_name": "Vikram Anand",
            "owner_initials": "VA",
            "rating": 4.5,
            "review_count": 87,
            "description": "Complete sanitary ware solutions — Jaquar, Kohler, Hindware authorized dealer. Bathroom fittings, tiles, and luxury fixtures.",
            "city": "Panchkula",
            "sector": "Sector 11",
            "address": "Booth 23, Sector 11 Market, Panchkula",
            "phone": "+91 98140 22334",
            "whatsapp": "+91 98140 22334",
            "timing": "9:30 AM – 8:00 PM",
            "verified": True,
            "featured": False,
            "trending": False,
            "is_new": True,
            "images": UNSPLASH["sanitary"],
            "products": [
                {"name": "Jaquar Wash Basin", "price": "₹8,999", "image": UNSPLASH["sanitary"][0]},
                {"name": "Kohler Shower", "price": "₹14,500", "image": UNSPLASH["sanitary"][1]},
            ],
        },
        {
            "name": "Rangoli Paints & Decor",
            "category": "Paints",
            "category_icon": "Palette",
            "owner_name": "Suman Kapoor",
            "owner_initials": "SK",
            "rating": 4.6,
            "review_count": 116,
            "description": "Asian Paints colour world authorized retailer. Texture finishes, waterproofing, wall designs. Free shade card consultation at site.",
            "city": "Chandigarh",
            "sector": "Sector 17",
            "address": "Shop 56, Sector 17 Plaza, Chandigarh",
            "phone": "+91 98765 11122",
            "whatsapp": "+91 98765 11122",
            "timing": "9:00 AM – 9:00 PM",
            "verified": True,
            "featured": False,
            "trending": True,
            "is_new": False,
            "images": UNSPLASH["paints"],
            "products": [
                {"name": "Royale Emulsion 20L", "price": "₹6,200", "image": UNSPLASH["paints"][0]},
                {"name": "Texture Paint Roll", "price": "₹1,850", "image": UNSPLASH["paints"][1]},
            ],
        },
        {
            "name": "Tricity Auto Hub",
            "category": "Automobile",
            "category_icon": "Car",
            "owner_name": "Amit Bedi",
            "owner_initials": "AB",
            "rating": 4.4,
            "review_count": 95,
            "description": "Multi-brand car service, denting & painting, insurance claims. RTO assistance and certified mechanics available 24/7 on call.",
            "city": "Mohali",
            "sector": "Sector 66",
            "address": "Plot 22, Sector 66, Mohali",
            "phone": "+91 98555 78899",
            "whatsapp": "+91 98555 78899",
            "timing": "8:00 AM – 8:00 PM",
            "verified": False,
            "featured": False,
            "trending": False,
            "is_new": True,
            "images": UNSPLASH["automobile"],
            "products": [
                {"name": "Full Car Service", "price": "₹3,499", "image": UNSPLASH["automobile"][0]},
                {"name": "AC Gas Refill", "price": "₹1,200", "image": UNSPLASH["automobile"][1]},
            ],
        },
        {
            "name": "Crystal Glass & Aluminum",
            "category": "Glass & Aluminum",
            "category_icon": "Square",
            "owner_name": "Harpreet Singh",
            "owner_initials": "HS",
            "rating": 4.3,
            "review_count": 54,
            "description": "Aluminum windows, glass partitions, façade glazing & UPVC doors. Custom-cut tempered & laminated glass for residential and commercial projects.",
            "city": "Mohali",
            "sector": "Phase 8",
            "address": "Plot 145, Phase 8-B, Mohali",
            "phone": "+91 95011 33445",
            "whatsapp": "+91 95011 33445",
            "timing": "10:00 AM – 7:30 PM",
            "verified": True,
            "featured": False,
            "trending": False,
            "is_new": False,
            "images": UNSPLASH["glass"],
            "products": [
                {"name": "UPVC Sliding Window", "price": "₹550/sqft", "image": UNSPLASH["glass"][0]},
                {"name": "Tempered Glass 12mm", "price": "₹350/sqft", "image": UNSPLASH["glass"][1]},
            ],
        },
        {
            "name": "Bookworm Stationers",
            "category": "Stationery",
            "category_icon": "Pencil",
            "owner_name": "Neha Verma",
            "owner_initials": "NV",
            "rating": 4.8,
            "review_count": 178,
            "description": "School & office stationery, art supplies, gift items, and printing services. Free home delivery for orders above ₹500 in Sector 35.",
            "city": "Chandigarh",
            "sector": "Sector 35",
            "address": "SCF 33, Sector 35-C, Chandigarh",
            "phone": "+91 99155 67788",
            "whatsapp": "+91 99155 67788",
            "timing": "9:00 AM – 9:30 PM",
            "verified": True,
            "featured": True,
            "trending": True,
            "is_new": False,
            "images": UNSPLASH["stationery"],
            "products": [
                {"name": "Faber-Castell Art Set", "price": "₹1,499", "image": UNSPLASH["stationery"][0]},
                {"name": "A4 Sheets 500pcs", "price": "₹280", "image": UNSPLASH["stationery"][1]},
            ],
        },
        {
            "name": "PowerLine Electrical Services",
            "category": "Electrical Services",
            "category_icon": "Zap",
            "owner_name": "Deepak Yadav",
            "owner_initials": "DY",
            "rating": 4.6,
            "review_count": 132,
            "description": "Licensed electricians for residential & commercial wiring. Inverters, solar installations, MCB upgrades. 24/7 emergency service across Tricity.",
            "city": "Panchkula",
            "sector": "Sector 20",
            "address": "Sector 20-D, Panchkula",
            "phone": "+91 98722 44556",
            "whatsapp": "+91 98722 44556",
            "timing": "24x7 Service",
            "verified": True,
            "featured": False,
            "trending": False,
            "is_new": True,
            "images": UNSPLASH["electrical"],
            "products": [
                {"name": "Inverter Install", "price": "₹2,500", "image": UNSPLASH["electrical"][0]},
                {"name": "Full Home Wiring", "price": "₹45/sqft", "image": UNSPLASH["electrical"][1]},
            ],
        },
    ]
    out = []
    for b in bs:
        b["id"] = f"biz_{uuid.uuid4().hex[:10]}"
        b["created_at"] = _now()
        b["like_count"] = 0
        b["owner_user_id"] = None  # seed-owned
        out.append(b)
    return out


SAMPLE_REVIEWS = [
    {"name": "Arjun K.", "rating": 5, "date": "2 days ago", "text": "Excellent quality and quick delivery. Owner is very helpful and knows his products well."},
    {"name": "Mehak S.", "rating": 4, "date": "1 week ago", "text": "Good range of products. Prices are reasonable. Recommended for sector residents."},
    {"name": "Tanveer R.", "rating": 5, "date": "2 weeks ago", "text": "Best in Tricity. Got everything I needed at one place. Will visit again."},
    {"name": "Pooja M.", "rating": 4, "date": "3 weeks ago", "text": "Friendly staff and good after-sales service. Slightly crowded on weekends."},
]


def get_seed_reviews(business_id: str):
    out = []
    for r in SAMPLE_REVIEWS:
        out.append({
            "id": f"rev_{uuid.uuid4().hex[:10]}",
            "business_id": business_id,
            "user_name": r["name"],
            "user_id": None,
            "rating": r["rating"],
            "date_label": r["date"],
            "text": r["text"],
            "created_at": _now(),
        })
    return out


STORIES = [
    {"id": "s1", "label": "Hardware", "icon": "Wrench", "color": "#f59e0b"},
    {"id": "s2", "label": "Furniture", "icon": "Sofa", "color": "#ec4899"},
    {"id": "s3", "label": "Sanitary", "icon": "ShowerHead", "color": "#6366f1"},
    {"id": "s4", "label": "Paints", "icon": "Palette", "color": "#10b981"},
    {"id": "s5", "label": "Automobile", "icon": "Car", "color": "#ef4444"},
    {"id": "s6", "label": "Glass", "icon": "Square", "color": "#8b5cf6"},
    {"id": "s7", "label": "Stationery", "icon": "Pencil", "color": "#06b6d4"},
    {"id": "s8", "label": "Electrical", "icon": "Zap", "color": "#f59e0b"},
]
