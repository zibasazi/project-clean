import { Home, User, Briefcase, FileText, MessageSquare, PlusCircle } from 'lucide-react'
import { NavBar } from "@/components/ui/tubelight-navbar"

export function NavBarDemo() {
  const navItems = [
    { name: 'خانه', url: '/', icon: Home },
    { name: 'افزودن', url: '/add', icon: PlusCircle },
    { name: 'کسب‌وکارها', url: '/businesses', icon: Briefcase },
    { name: 'چت', url: '/chat', icon: MessageSquare },
    { name: 'پروفایل', url: '/profile', icon: User }
  ]

  return <NavBar items={navItems} />
}
