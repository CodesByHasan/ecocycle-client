import { getSessionUser } from "@/lib/session";
import { NavbarView } from "./NavbarView";

export async function Navbar() {
  const user = await getSessionUser();

  return (
    <NavbarView
      user={user && user.status === "ACTIVE" ? { name: user.name, email: user.email, image: user.image, role: user.role } : null}
    />
  );
}
