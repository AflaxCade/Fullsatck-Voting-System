import React, { useEffect, useState } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function SafeSidebarTrigger({ className }) {
    const [canRender, setCanRender] = useState(false);
    const [error, setError] = useState(false);

    useEffect(() => {
        // Check if we're in a sidebar context by trying to render
        setCanRender(true);
    }, []);

    if (!canRender || error) {
        return null;
    }

    return (
        <ErrorBoundary onError={() => setError(true)}>
            <SidebarTrigger className={className} />
        </ErrorBoundary>
    );
}

// Simple error boundary to catch context errors
class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch() {
        this.props.onError();
    }

    render() {
        if (this.state.hasError) {
            return null;
        }
        return this.props.children;
    }
}
