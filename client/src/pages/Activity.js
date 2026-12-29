import React, { useEffect, useState } from "react";
import API from "../services/api";
import { Activity as ActivityIcon, CheckCheck, Clock, CheckCircle2 } from "lucide-react";
import clsx from "clsx";

export default function Activity() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchActivity = async () => {
    try {
      const res = await API.get("/activity");
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivity();
  }, []);

  const markRead = async (id) => {
    try {
      await API.patch(`/activity/${id}`);
      setItems((prev) => prev.map((it) => (it._id === id ? { ...it, isRead: true } : it)));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllRead = async () => {
    try {
      await API.patch("/activity/read-all");
      setItems((prev) => prev.map((it) => ({ ...it, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = filter === "unread" ? items.filter((i) => !i.isRead) : items;
  const unreadCount = items.filter((i) => !i.isRead).length;

  return (
    <div className="space-y-8 font-outfit">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center">
            <ActivityIcon size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Activity Timeline</h1>
            <p className="text-slate-500 text-sm font-medium">
              Recent workspace events and notifications ({unreadCount} unread)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1">
            {["all", "unread"].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={clsx(
                  "px-4 py-1.5 rounded-lg text-sm font-bold capitalize transition-all",
                  filter === tab ? "bg-primary text-white" : "text-slate-500 hover:text-slate-900"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-black transition-all"
            >
              <CheckCheck size={16} /> Mark all read
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-[32px] border border-slate-100 shadow-premium overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-slate-400">
            <Clock size={36} className="mx-auto mb-3 opacity-30" />
            <p className="font-bold">No {filter === "unread" ? "unread " : ""}activity found</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {filtered.map((item) => (
              <div
                key={item._id}
                className={clsx(
                  "p-6 flex items-start justify-between gap-4 transition-colors",
                  item.isRead ? "bg-white" : "bg-primary/5"
                )}
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-primary shrink-0">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <p className={clsx("text-sm", item.isRead ? "text-slate-700" : "text-slate-900 font-bold")}>
                      {item.action}
                    </p>
                    {item.message && (
                      <p className="text-xs text-slate-500 mt-1">{item.message}</p>
                    )}
                    <p className="text-[11px] text-slate-400 mt-1.5 font-medium">
                      By <span className="capitalize">{item.user || "system"}</span> ·{" "}
                      {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
                {!item.isRead && (
                  <button
                    onClick={() => markRead(item._id)}
                    className="text-xs font-bold text-primary hover:underline shrink-0"
                  >
                    Mark read
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
