"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { registerSchema } from "@/lib/validations";
import Link from "next/link";

export default function RegisterPage() {
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const router = useRouter();

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError("");
		setIsLoading(true);
		try {
			registerSchema.parse({ name: name || "User", email, password });
			const res = await fetch("/api/auth/sign-up/email", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, password, name }),
			});
			if (!res.ok) {
				const data = await res.json();
				throw new Error(data.message || "Sign up failed");
			}
			router.push("/");
		} catch (err: any) {
			setError(err.message || "An error occurred");
		} finally {
			setIsLoading(false);
		}
	};

	const handleGoogle = () => {
		window.location.href = "/api/auth/sign-in/social/google";
	};

	return (
		<div className="flex items-center justify-center min-h-screen p-4 bg-gradient-to-br from-background to-muted">
			<Card className="w-full max-w-md shadow-xl border-2">
				<CardHeader className="space-y-4 text-center">
					<CardTitle className="text-2xl">Create account</CardTitle>
					<CardDescription className="mt-2">Sign up with email or Google</CardDescription>
				</CardHeader>
				<CardContent>
					<form onSubmit={handleSubmit} className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="name">Name</Label>
							<Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
						</div>
						<div className="space-y-2">
							<Label htmlFor="email">Email</Label>
							<Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
						</div>
						<div className="space-y-2">
							<Label htmlFor="password">Password</Label>
							<Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" required />
						</div>
						{error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
						<Button type="submit" className="w-full" disabled={isLoading}>
							{isLoading ? "Creating..." : "Sign Up"}
						</Button>
					</form>
				</CardContent>
				<CardFooter className="flex flex-col space-y-4">
					<div className="text-sm text-muted-foreground">
						Have an account? <Link href="/login" className="underline">Sign in</Link>
					</div>
					<div className="relative w-full">
						<Separator />
						<div className="absolute inset-0 flex items-center justify-center">
							<span className="bg-background px-2 text-xs uppercase text-muted-foreground">Or continue with</span>
						</div>
					</div>
					<Button variant="outline" onClick={handleGoogle} className="w-full">
						Continue with Google
					</Button>
				</CardFooter>
			</Card>
		</div>
	);
}
