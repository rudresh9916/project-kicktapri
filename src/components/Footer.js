import Link from "next/link";

export default function Footer() {
    return (
        <footer>
            <div className="foot-logo">KICKTAPRI™</div>
            <ul className="foot-links">
                <li><Link href="#">Privacy</Link></li>
                <li><Link href="#">Terms</Link></li>
                <li><Link href="#">Instagram</Link></li>
                <li><Link href="#">Contact</Link></li>
            </ul>
            <div className="foot-copy">© 2025 Kicktapri. All rights reserved.</div>
        </footer>
    );
}
