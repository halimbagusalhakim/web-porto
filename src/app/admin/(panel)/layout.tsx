import Link from "next/link";
import { signOut } from "../actions";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="admin-nav" aria-label="Admin">
        <Link href="/admin">Project</Link>
        <Link href="/admin/profil">Profil</Link>
        <Link href="/" className="admin-nav-end">Lihat web</Link>
        <form action={signOut}><button>Keluar</button></form>
      </nav>
      {children}
    </>
  );
}
