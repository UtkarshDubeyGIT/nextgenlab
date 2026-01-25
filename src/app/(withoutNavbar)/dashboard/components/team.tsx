import React from "react";
import Image from "next/image";

export default function TeamProfilesEditor() {
  const teamMembers: Array<{ avatar: string; name: string; role: string; bio: string }> = []

  return (
    <div>
      <h2>Team Profiles</h2>
      <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
        {teamMembers.length > 0 ? teamMembers.map((member, idx) => (
          <div
            key={idx}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              padding: "1rem",
              width: "220px",
              textAlign: "center",
              background: "#fafafa",
            }}
          >
            <Image
              src={member.avatar}
              alt={member.name}
              width={80}
              height={80}
              style={{
                borderRadius: "50%",
                objectFit: "cover",
                marginBottom: "0.5rem",
              }}
            />
            <h3 style={{ margin: "0.5rem 0 0.25rem" }}>{member.name}</h3>
            <p style={{ fontWeight: "bold", margin: 0 }}>{member.role}</p>
            <p style={{ fontSize: "0.95em", color: "#555" }}>{member.bio}</p>
          </div>
        )) : <p>No team members yet.</p>}
      </div>
    </div>
  );
}
