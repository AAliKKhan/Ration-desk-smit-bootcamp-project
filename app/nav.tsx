import Link from "next/link";

export default function Nav() {
  return (
    <nav className="menu">
      <Link href="/">Families</Link>
      <Link href="/stock">Stock</Link>
      <Link href="/distribution">Distribution</Link>
      <Link href="/report">Report</Link>
    </nav>
  );
}
