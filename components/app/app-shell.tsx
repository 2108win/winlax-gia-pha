import {
  LogOut,
  Menu,
  Network,
  Share2,
  Table2,
  Upload,
  Users,
} from "lucide-react";
import Link from "next/link";
import { signOutAction } from "@/lib/auth/actions";

const navigationItems = [
  { href: "/dashboard", icon: Users, label: "Tổng quan" },
  { href: "/people", icon: Table2, label: "Danh sách" },
  { href: "/tree", icon: Network, label: "Cây gia phả" },
  { href: "/import", icon: Upload, label: "Import" },
  { href: "/sharing", icon: Share2, label: "Chia sẻ" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-base-200/70 min-h-screen">
      <div className="drawer lg:drawer-open">
        <input id="app-drawer" type="checkbox" className="drawer-toggle" />
        <aside className="drawer-side z-40">
          <label
            aria-label="Đóng menu"
            className="drawer-overlay"
            htmlFor="app-drawer"
          />
          <nav className="bg-base-100 border-base-300 min-h-full w-80 border-r px-4 py-5">
            <Link
              className="mb-6 flex items-center gap-3 rounded-box px-2"
              href="/dashboard"
            >
              <span className="bg-primary text-primary-content grid h-11 w-11 place-items-center rounded-2xl shadow-sm">
                <Network size={22} />
              </span>
              <span className="min-w-0">
                <span className="block text-base font-semibold">
                  Gia phả Studio
                </span>
                <span className="text-base-content/55 block text-xs">
                  Không gian quản lý gia đình
                </span>
              </span>
            </Link>

            <ul className="menu menu-md gap-1 p-0">
              {navigationItems.map((item) => {
                const Icon = item.icon;

                return (
                  <li key={item.href}>
                    <Link
                      className="rounded-xl px-3 py-3 font-medium"
                      href={item.href}
                    >
                      <Icon className="text-base-content/60" size={18} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="border-base-300 bg-base-200/70 mt-6 rounded-2xl border p-4">
              <p className="text-sm font-medium">Không gian phả hệ</p>
              <p className="text-base-content/60 mt-1 text-xs leading-5">
                Dữ liệu, cây quan hệ và chia sẻ được quản lý trong cùng một
                workspace.
              </p>
            </div>
          </nav>
        </aside>

        <div className="drawer-content">
          <header className="bg-base-100/90 border-base-300 sticky top-0 z-30 border-b backdrop-blur">
            <div className="navbar mx-auto min-h-16 max-w-[1600px] px-4 lg:px-8">
              <div className="flex-1 gap-3">
                <label
                  aria-label="Mở menu"
                  className="btn btn-square btn-ghost btn-sm lg:hidden"
                  htmlFor="app-drawer"
                >
                  <Menu size={18} />
                </label>
                <div>
                  <p className="text-sm font-semibold">Workspace gia phả</p>
                  <p className="text-base-content/55 hidden text-xs sm:block">
                    Quản lý phả hệ, thành viên và quyền chia sẻ
                  </p>
                </div>
              </div>
              <form action={signOutAction}>
                <button
                  aria-label="Đăng xuất"
                  className="btn btn-ghost btn-sm"
                  type="submit"
                >
                  <LogOut size={18} />
                </button>
              </form>
            </div>
          </header>

          <main className="mx-auto max-w-[1600px] p-4 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
