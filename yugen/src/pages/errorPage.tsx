import React from "react";
import FuzzyText from "../SmallComponents/FuzzyText";

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Error caught by ErrorBoundary:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-screen items-center justify-center bg-background text-foreground">
          <div className="w-full max-w-[90vw] rounded-xl border border-border bg-surface shadow-sm p-6 overflow-y-auto max-h-[80vh] flex flex-col items-center space-y-6">
            <div className="flex flex-col items-center space-y-2 text-center">
              <FuzzyText baseIntensity={0.2}>404</FuzzyText>
              <FuzzyText baseIntensity={0.2}>Unexpected Error</FuzzyText>
              <p className="text-muted text-sm mt-2 max-w-md">
                We’re sorry this happened. Try refreshing the page. If the issue
                continues, please follow the steps below:
              </p>
            </div>

            <div className="w-full flex flex-col md:flex-row gap-6 justify-center">
              <ul className="list-decimal list-inside space-y-2 text-foreground text-sm flex-1">
                <li>Open the dev tools (F12)</li>
                <li>Navigate to the console tab</li>
                <li>Copy or screenshot the red error message</li>
                <li>Send it to us via contact info below</li>
              </ul>

              <div className="flex-1 space-y-1 text-muted text-sm">
                <p className="font-medium text-foreground">Contact info:</p>
                <p>Email: support@try-yugen.com</p>
                <p>
                  Address: All over the world (until we can afford an office...)
                </p>
              </div>
            </div>

            <p className="text-muted text-sm">Thanks for your patience :)</p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
