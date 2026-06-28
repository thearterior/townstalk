import { useEffect, useState } from "react";
import { Plus, Wrench, Sofa, ShowerHead, Palette, Car, Square, Pencil, Zap } from "lucide-react";
import { api } from "@/lib/api";

const ICONS = { Wrench, Sofa, ShowerHead, Palette, Car, Square, Pencil, Zap };

export default function StoriesBar({ onSelect }) {
  const [stories, setStories] = useState([]);
  useEffect(() => { api.get("/stories").then((r) => setStories(r.data)).catch(() => {}); }, []);
  return (
    <div className="relative" data-testid="stories-bar">
      <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
        <button data-testid="story-create" className="flex-shrink-0 flex flex-col items-center gap-1.5">
          <div className="w-[68px] h-[68px] rounded-full border-2 border-dashed border-[#333333] flex items-center justify-center bg-[#1a1a1a]">
            <Plus className="w-6 h-6 text-[#a1a1aa]" />
          </div>
          <span className="text-[11px] text-[#a1a1aa]">Your Story</span>
        </button>
        {stories.map((s) => {
          const Icon = ICONS[s.icon] || Wrench;
          return (
            <button
              key={s.id}
              data-testid={`story-${s.id}`}
              onClick={() => onSelect(s.label)}
              className="flex-shrink-0 flex flex-col items-center gap-1.5 group"
            >
              <div className="story-ring p-[2.5px] rounded-full transition-transform group-hover:scale-105">
                <div className="w-[64px] h-[64px] rounded-full bg-[#0f0f0f] p-[3px]">
                  <div
                    className="w-full h-full rounded-full flex items-center justify-center"
                    style={{ background: `radial-gradient(circle at 30% 30%, ${s.color}40, ${s.color}10)` }}
                  >
                    <Icon className="w-6 h-6" strokeWidth={1.8} style={{ color: s.color }} />
                  </div>
                </div>
              </div>
              <span className="text-[11px] text-white max-w-[68px] truncate">{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
