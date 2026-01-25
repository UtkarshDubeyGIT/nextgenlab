"use client"

import {
  Avatar,
} from "@/components/ui/avatar"

export function NavUser({
  user,
}: {
  user: {
    name: string
    email: string
    
  }
}) {
  return (
   <div>
    <div>
      <Avatar>
        {/* <AvatarImage src={user.avatar} alt={user.name} /> */}
        <div> {user.name}  </div>
        <div> {user.email}  </div>
        <button className="bg-red-500 text-white p-2 rounded-md">Logout</button>
      </Avatar>
    </div>
   </div>
  )
}
