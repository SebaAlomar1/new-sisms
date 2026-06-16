import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nextProvider } from "react-i18next";
import { Provider } from "react-redux";
import { LocaleSync } from "./components/i18n/LocaleSync";
import { ThemeSync } from "./components/theme/ThemeSync";
import { AuthBootstrap } from "./components/auth/AuthBootstrap";
import { NotificationSoundInit } from "./components/NotificationSoundInit";
import { ToastProvider } from "./components/ui/Toast";
import { SocketProvider } from "./socket/SocketProvider";
import i18n from "./i18n/config";
import { store } from "./store/store";
import { PublicBackdrop } from "./components/layout/PublicBackdrop";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { AppRouter } from "./routes/AppRouter";

const queryClient = new QueryClient();

export function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <Provider store={store}>
        <LocaleSync />
        <ThemeSync />
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <AuthBootstrap />
            <NotificationSoundInit />
            <SocketProvider>
              <div className="relative min-h-dvh">
                <PublicBackdrop />
                <div className="relative z-[1]">
                  <ErrorBoundary>
                    <AppRouter />
                  </ErrorBoundary>
                </div>
              </div>
            </SocketProvider>
          </ToastProvider>
        </QueryClientProvider>
      </Provider>
    </I18nextProvider>
  );
}
