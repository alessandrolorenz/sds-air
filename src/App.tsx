import { Footer, Header } from "compositions";
import { AllProviders } from "data";
import { ChatPage } from "./examples/ChatPage";
import { Demo } from "./examples/Demo";
import { FAQs } from "./examples/FAQs";
import { PanelSections } from "./examples/PanelSections";
import { PricingGrid } from "./examples/PricingGrid";
import { ProductDetails } from "./examples/ProductDetails";
import { ProductGrid } from "./examples/ProductGrid";
import { WelcomeHero } from "./examples/WelcomeHero";

/**
 * Toggle SHOW_CHAT to true to render the AI ChatPage as the full-screen app.
 * Set to false to show the original SDS demo content.
 *
 * In a real app you would use a router (e.g. React Router) to navigate
 * between the chat page and the rest of the application.
 */
const SHOW_CHAT = false;

function App() {
  if (SHOW_CHAT) {
    return <ChatPage />;
  }

  return (
    <AllProviders>
      <Header />
      <Demo />
      <WelcomeHero />
      <PanelSections />
      <PricingGrid />
      <FAQs />
      <ProductDetails />
      <ProductGrid />
      <Footer />
    </AllProviders>
  );
}

export default App;
