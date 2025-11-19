import { redirect } from "next/navigation";
import { auth } from "@/lib/auth.server";
import Link from "next/link";
import styles from "./layout.module.css";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className={styles.container}>
      {/* Navigation */}
      <nav className={styles.navbar}>
        <div className={styles.navContent}>
          <Link href="/dashboard" className={styles.navBrand}>
            📚 책
          </Link>
          <div className={styles.navRight}>
            <span className={styles.navUser}>
              {session.user?.name || session.user?.email}
            </span>
            <Link href="/api/auth/signout" className={styles.navSignout}>
              로그아웃
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
