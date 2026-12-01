import { useEffect } from "react";
import BuyCar from "./pages/BuyCar";
import Documents from "./pages/Documents";
import { FinanceApply, FinanceBank } from "./pages/Finance";
import FullPayment from "./pages/FullPayment";
import Insurance from "./pages/Insurance";
import Onboarding from "./pages/Onboarding";
import OnboardingNew from "./pages/OnboardingNew";
import { INS_BASE, isInsStep } from "./data/insurance";
import LoanApplication from "./pages/LoanApplication";
import { FULL_BASE, isFullStep } from "./data/fullPayment";
import { LOAN_BASE, isLoanStep } from "./data/loan";
import Chat from "./pages/Chat";
import Story from "./pages/Story";
import States from "./pages/States";
import StyleGuide from "./pages/StyleGuide";
import {
  DOCUMENTS_PATH,
  FINANCE_APPLY_PATH,
  FINANCE_BANK_PATH,
  START_PATH,
  STEPS,
} from "./data/booking";
import { navigate, useLocation } from "./router";

/*
 * Routes
 *   /onboarding                the onboarding: brand, Otto, a chat intro, story cards
 *   /onboarding-new            the newer onboarding: Otto minimises into the nav bar, the four cards arrive as a swipeable row inside the chat (the root address opens it)
 *   /story                     the older opening animation and stories, full screen
 *   /chat                      the chat: the whole app after the stories (/home redirects here)
 *   /chat-new                  the first-time home: Otto introduces itself, then every action as grouped pills (?view=grid for the icon grid)
 *   /chat-1                    the earlier chat with the 2x2 "browse what we do" grid (/chat-2 redirects to /chat)
 *   /buy-car                   redirects to /buy-car/received
 *   /buy-car/received ...      one page per state of the car purchase (see STEPS in data/booking.ts)
 *   /buy-car/documents         upload the documents
 *   /states                    reviewer index of every screen (temporary)
 *   /style-guide               temporary style guide
 * Old /booking addresses redirect to the matching /buy-car address.
 */
export default function App() {
  const { path, search } = useLocation();
  const stepIndex = STEPS.findIndex((s) => s.path === path);

  const loanStep = path.startsWith(`${LOAN_BASE}/`)
    ? path.slice(LOAN_BASE.length + 1)
    : "";

  const fullStep = path.startsWith(`${FULL_BASE}/`)
    ? path.slice(FULL_BASE.length + 1)
    : "";

  const insStep = path.startsWith(`${INS_BASE}/`)
    ? path.slice(INS_BASE.length + 1)
    : "";

  const redirect =
    path === "/" || path === "/welcome"
      ? "/onboarding-new"
      : path === "/home" || path === "/chat-2"
        ? "/chat"
        : path === "/buy-car" ||
            path === "/booking" ||
            path === "/booking/received"
          ? START_PATH
          : path === "/booking/documents"
            ? DOCUMENTS_PATH
            : path.startsWith("/booking/")
              ? path.replace("/booking/", "/buy-car/")
              : null;
  const known =
    path === "/story" ||
    path === "/onboarding" ||
    path === "/onboarding-new" ||
    path === "/chat" ||
    path === "/chat-1" ||
    path === "/chat-new" ||
    path === "/states" ||
    path === "/style-guide" ||
    path === DOCUMENTS_PATH ||
    path === FINANCE_BANK_PATH ||
    path === FINANCE_APPLY_PATH ||
    isLoanStep(loanStep) ||
    isFullStep(fullStep) ||
    isInsStep(insStep) ||
    stepIndex >= 0;

  useEffect(() => {
    if (redirect) navigate(redirect, { replace: true });
    else if (!known) navigate("/chat", { replace: true });
  }, [redirect, known]);

  if (redirect) return null;
  if (stepIndex >= 0)
    return <BuyCar key={path} step={stepIndex} search={search} />;
  if (path === DOCUMENTS_PATH) return <Documents />;
  if (isInsStep(insStep)) return <Insurance key={path} step={insStep} />;
  if (isFullStep(fullStep)) return <FullPayment key={path} step={fullStep} />;
  if (isLoanStep(loanStep))
    return <LoanApplication key={path} step={loanStep} search={search} />;
  if (path === FINANCE_BANK_PATH) return <FinanceBank />;
  if (path === FINANCE_APPLY_PATH) return <FinanceApply search={search} />;
  if (path === "/story") return <Story />;
  if (path === "/onboarding") return <Onboarding />;
  if (path === "/onboarding-new") return <OnboardingNew />;
  if (path === "/chat") return <Chat />;
  if (path === "/chat-1") return <Chat browse path="/chat-1" />;
  if (path === "/chat-new") return <Chat first path="/chat-new" />;
  if (path === "/states") return <States />;
  if (path === "/style-guide") return <StyleGuide />;
  return null;
}
