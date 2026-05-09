import { SignedIn, SignedOut, SignInButton, UserButton, useAuth, useUser } from "@clerk/clerk-react";
import { useEffect, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { userContextObj } from "../contexts/AuthorContext";
import { API_URL } from "../config";

function Header() {
  const { isSignedIn, getToken } = useAuth();
  const { isLoaded } = useUser();
  const navigate = useNavigate();
  const { setCurrentUser } = useContext(userContextObj);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!isSignedIn || !isLoaded || checked) return;

    const checkUserAndNavigate = async () => {
      try {
        const token = await getToken();
        const res = await fetch(`${API_URL}/user-api/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch user profile");

        const data = await res.json();

        if (data.firstLogin === true) {
          navigate("/role-selection");
          return;
        }

        setCurrentUser(data.payload);
        setChecked(true);

        if (data.payload.role === "USER") {
          navigate("/user-dashboard");
        } else {
          navigate("/author-dashboard");
        }
      } catch (err) {
        console.error("Header auth check error:", err);
      }
    };

    checkUserAndNavigate();
  }, [isSignedIn, isLoaded, getToken, navigate, setCurrentUser, checked]);

  return (
    <header className="header">
      <div className="header-inner">
        <a href="/" className="logo">BLOGAPP</a>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 12 }}>
          <SignedOut>
            <SignInButton mode="modal">
              <button style={{
                background: "var(--accent)", color: "#fff",
                border: "none", borderRadius: 7, cursor: "pointer",
                fontSize: "0.875rem", fontWeight: 500,
                padding: "8px 20px", fontFamily: "Inter, sans-serif",
              }}>
                Sign In
              </button>
            </SignInButton>
          </SignedOut>

          <SignedIn>
            <UserButton />
          </SignedIn>
        </div>
      </div>
    </header>
  );
}

export default Header;
