import { Link } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "../components/ui/card";
import { useTheme } from "../components/ThemeProvider";
import { Users, Vote, Calendar, ShieldCheck, TrendingUp, Sun, Moon } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import useMeta from "../hooks/useMeta";


export default function LandingPage() {
    const { theme, setTheme } = useTheme();
    useMeta({
    title: "VoteApp | Landing Page",
    description: "A secure, modern, and easy-to-use platform for managing elections, candidates, and votes.",
  });
    return (
        <div className="min-h-screen flex flex-col bg-background">
            {/* Header */}
            <header className="flex items-center justify-between px-8 py-6 border-b bg-card/80">
                <div className="flex items-center gap-2">
                    <img src="/vite.svg" alt="Logo" className="h-10 w-10" />
                    <span className="text-2xl font-bold tracking-tight text-primary">Voting App</span>
                </div>
                <div className="flex gap-2 items-center">

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                        className="h-8 w-8"
                    >
                        {theme === "dark" ? (
                            <Sun className="h-4 w-4" />
                        ) : (
                            <Moon className="h-4 w-4" />
                        )}
                        <span className="sr-only">Toggle theme</span>
                    </Button>
                    <Link to="/login">
                        <Button>Login</Button>
                    </Link>
                </div>
            </header>

            {/* Hero Section */}
            <section className="flex flex-col items-center justify-center flex-1 px-4 py-12 bg-gradient-to-b from-background to-muted/40">
                <h1 className="text-4xl md:text-5xl font-extrabold text-center mb-4 tracking-tight">Empowering Digital Democracy</h1>
                <p className="text-lg md:text-xl text-muted-foreground text-center max-w-2xl mb-8">
                    A secure, modern, and easy-to-use platform for managing elections, candidates, and votes. Built with React, Django, and Shadcn UI for a seamless experience.
                </p>
                <div className="flex flex-col md:flex-row gap-4 mb-10">
                    <Link to="/login">
                        <Button size="lg">Get Started</Button>
                    </Link>
                    <a href="https://github.com/AflaxCade/Fullsatck-Voting-System" target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="lg" className="flex items-center gap-2">
                            <FaGithub className="h-5 w-5" />
                            View on GitHub
                        </Button>
                    </a>
                </div>
                <div className="flex flex-wrap gap-6 justify-center">
                    <Card className="w-64 bg-card/90">
                        <CardHeader className="flex flex-row items-center gap-2">
                            <Users className="text-primary" />
                            <CardTitle className="text-lg">User Management</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">Easily manage voters, admins, and candidates with robust role-based access control.</p>
                        </CardContent>
                    </Card>
                    <Card className="w-64 bg-card/90">
                        <CardHeader className="flex flex-row items-center gap-2">
                            <Vote className="text-primary" />
                            <CardTitle className="text-lg">Transparent Voting</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">Cast and count votes securely with real-time results and audit trails.</p>
                        </CardContent>
                    </Card>
                    <Card className="w-64 bg-card/90">
                        <CardHeader className="flex flex-row items-center gap-2">
                            <Calendar className="text-primary" />
                            <CardTitle className="text-lg">Election Scheduling</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">Schedule and manage multiple elections with automated reminders and deadlines.</p>
                        </CardContent>
                    </Card>
                    <Card className="w-64 bg-card/90">
                        <CardHeader className="flex flex-row items-center gap-2">
                            <ShieldCheck className="text-primary" />
                            <CardTitle className="text-lg">Security & Privacy</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">End-to-end encryption, secure authentication, and privacy-first design.</p>
                        </CardContent>
                    </Card>
                    <Card className="w-64 bg-card/90">
                        <CardHeader className="flex flex-row items-center gap-2">
                            <TrendingUp className="text-primary" />
                            <CardTitle className="text-lg">Analytics & Insights</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">Visualize participation, trends, and results with interactive charts and dashboards.</p>
                        </CardContent>
                    </Card>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-16 px-4 bg-background border-t">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-3xl font-bold text-center mb-8">How It Works</h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="flex flex-col items-center">
                            <div className="bg-primary/10 rounded-full p-4 mb-4">
                                <Users className="h-8 w-8 text-primary" />
                            </div>
                            <h3 className="font-semibold text-lg mb-2">Register</h3>
                            <p className="text-sm text-muted-foreground text-center">Sign up as a voter, candidate, or admin to access the platform.</p>
                        </div>
                        <div className="flex flex-col items-center">
                            <div className="bg-primary/10 rounded-full p-4 mb-4">
                                <Calendar className="h-8 w-8 text-primary" />
                            </div>
                            <h3 className="font-semibold text-lg mb-2">Participate</h3>
                            <p className="text-sm text-muted-foreground text-center">Join elections, nominate candidates, and cast your vote securely.</p>
                        </div>
                        <div className="flex flex-col items-center">
                            <div className="bg-primary/10 rounded-full p-4 mb-4">
                                <TrendingUp className="h-8 w-8 text-primary" />
                            </div>
                            <h3 className="font-semibold text-lg mb-2">View Results</h3>
                            <p className="text-sm text-muted-foreground text-center">See real-time results and analytics as soon as voting ends.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Call to Action Section */}
            <section className="py-12 px-4 bg-muted/40 border-t flex flex-col items-center">
                <h2 className="text-2xl md:text-3xl font-bold mb-4 text-center">Ready to experience secure, digital voting?</h2>
                <p className="text-center text-muted-foreground mb-6 max-w-2xl">
                    Join thousands of users who trust our platform for transparent, efficient, and reliable elections. Sign up now and be part of the future of voting!
                </p>
                <Link to="/register">
                    <Button size="lg">Create an Account</Button>
                </Link>
            </section>

            {/* Footer */}
            <footer className="text-center text-xs text-muted-foreground py-4 border-t bg-background/80">
                &copy; {new Date().getFullYear()} Voting App. All rights reserved. | Built by <a href="https://github.com/AflaxCade" className="underline hover:text-primary ml-1" target="_blank" rel="noopener noreferrer">AflaxCade</a>
            </footer>
        </div>
    );
}
