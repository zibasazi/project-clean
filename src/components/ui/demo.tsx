import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserRound } from "lucide-react";

function AvatarDemo() {
	return (
		<Avatar>
			<AvatarImage src="https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=facearea&w=80&h=80&facepad=2" alt="Kelly King" />
			<AvatarFallback>KK</AvatarFallback>
		</Avatar>
	);
}

function AvatarFallbackDemo() {
	return (
		<Avatar>
			<AvatarFallback>KK</AvatarFallback>
		</Avatar>
	);
}

function AvatarIconDemo() {
	return (
		<Avatar>
			<AvatarFallback>
				<UserRound size={16} strokeWidth={2} className="opacity-60" aria-hidden="true" />
			</AvatarFallback>
		</Avatar>
	);
}

export { AvatarDemo, AvatarFallbackDemo, AvatarIconDemo };