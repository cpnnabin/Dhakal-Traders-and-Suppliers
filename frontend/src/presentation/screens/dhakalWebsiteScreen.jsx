import React, { useEffect } from 'react';
import { useViewModel } from '../viewmodels/baseViewModel.jsx';
import SiteHeader from '../widgets/layout/siteHeader.jsx';
import SiteFooter from '../widgets/layout/siteFooter.jsx';
import HeroSection from '../widgets/sections/heroSection.jsx';
import AboutSection from '../widgets/sections/aboutSection.jsx';
import FounderSection from '../widgets/sections/founderSection.jsx';
import ServicesSection from '../widgets/sections/servicesSection.jsx';
import ProductsSection from '../widgets/sections/productsSection.jsx';
import SpecialtySection from '../widgets/sections/specialtySection.jsx';
import GallerySection from '../widgets/sections/gallerySection.jsx';
import FaqSection from '../widgets/sections/faqSection.jsx';
import FannedCarouselSection from '../widgets/sections/fannedCarouselSection.jsx';
import LocationSection from '../widgets/sections/locationSection.jsx';
import ContactSection from '../widgets/sections/contactSection.jsx';
import CartDrawer from '../widgets/cart/cartDrawer.jsx';
import CheckoutModal from '../widgets/cart/checkoutModal.jsx';
import '../../styles/app.css';

/**
 * Main screen for the Dhakal Traders & Suppliers public website + dynamic store.
 */
export default function DhakalWebsiteScreen({
  websiteViewModel,
  authViewModel,
  navigateTo,
}) {
  const wvm = useViewModel(websiteViewModel);
  const avm = useViewModel(authViewModel);

  useEffect(() => {
    if (!wvm.websiteData) {
      wvm.loadWebsiteData();
    } else {
      // Refresh live DB stock/prices when returning from cPanel
      wvm.refreshStoreProducts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (wvm.error && !wvm.websiteData) {
    return (
      <div className="dt-app dt-loader-screen" style={{ padding: 24, textAlign: 'center' }}>
        <p style={{ margin: '0 0 16px', color: '#fecaca', maxWidth: 420 }}>
          {wvm.error}
        </p>
        <button
          type="button"
          className="gss-btn gss-btn--cyan"
          onClick={() => wvm.loadWebsiteData()}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!wvm.siteInfo) {
    return (
      <div className="dt-app dt-loader-screen">
        <div className="dt-spinner" aria-hidden="true" />
        <p style={{ margin: 0, fontSize: 15, color: 'rgba(255,255,255,0.82)' }}>
          Loading Dhakal Traders &amp; Suppliers...
        </p>
      </div>
    );
  }

  return (
    <div className="dt-app">
      <SiteHeader
        brand={wvm.siteInfo.brand}
        lang={wvm.lang}
        onChangeLang={(nextLang) => wvm.setLanguage(nextLang)}
        navigateTo={navigateTo}
        isLoggedIn={avm.isLoggedIn}
        cartCount={wvm.cartCount}
        onOpenCart={() => wvm.openCart()}
      />

      <main>
        <HeroSection brand={wvm.siteInfo.brand} hero={wvm.hero} lang={wvm.lang} />

        <AboutSection
          brand={wvm.siteInfo.brand}
          about={wvm.about}
          paragraphs={wvm.siteInfo.aboutParagraphs}
          cards={wvm.siteInfo.aboutCards}
          lang={wvm.lang}
        />

        <SpecialtySection
          lang={wvm.lang}
          specialty={wvm.specialty}
          onOrderTimur={(product) => wvm.selectProductForInquiry(product)}
          navigateTo={navigateTo}
        />

        <ServicesSection services={wvm.services} lang={wvm.lang} />

        <ProductsSection
          products={wvm.filteredProducts}
          allProducts={wvm.products}
          categories={wvm.categories}
          activeCategory={wvm.activeCategory}
          searchQuery={wvm.searchQuery}
          onSelectCategory={(cat) => wvm.setCategory(cat)}
          onSearchChange={(q) => wvm.setSearchQuery(q)}
          selectedDetail={wvm.selectedProductDetail}
          onOpenDetail={(product) => wvm.setProductDetail(product)}
          onCloseDetail={() => wvm.setProductDetail(null)}
          onAddToCart={(product, qty) => wvm.addToCart(product, qty)}
          onOrderProduct={(product) => wvm.selectProductForInquiry(product)}
          onViewProductPage={(product) => navigateTo(`/product/${product.id}`)}
          lang={wvm.lang}
        />

        <FounderSection owner={wvm.siteInfo.owner} lang={wvm.lang} navigateTo={navigateTo} />

        <FannedCarouselSection lang={wvm.lang} navigateTo={navigateTo} slides={wvm.hubSlides} />

        <FaqSection lang={wvm.lang} faqs={wvm.faqs} />

        <GallerySection
          photos={wvm.photos}
          videos={wvm.videos}
          lang={wvm.lang}
        />

        <LocationSection brand={wvm.siteInfo.brand} lang={wvm.lang} />

        <ContactSection
          brand={wvm.siteInfo.brand}
          lang={wvm.lang}
          orderProduct={wvm.orderProduct}
          isSubmitting={wvm.isSubmitting}
          submitError={wvm.submitError}
          submitSuccess={wvm.submitSuccess}
          onSubmitContact={(payload) => wvm.submitContact(payload)}
          onSubmitInquiry={(payload) => wvm.submitInquiry(payload)}
          onClearOrderProduct={() => wvm.selectProductForInquiry(null)}
          onClearStatus={() => wvm.clearSubmissionState()}
        />
      </main>

      <SiteFooter brand={wvm.siteInfo.brand} lang={wvm.lang} navigateTo={navigateTo} />

      <CartDrawer
        open={wvm.cartOpen}
        items={wvm.cartItems}
        total={wvm.cartTotal}
        customer={wvm.checkoutCustomer}
        lang={wvm.lang}
        onClose={() => wvm.closeCart()}
        onUpdateQty={(id, qty) => wvm.updateCartQty(id, qty)}
        onRemoveItem={(id) => wvm.removeFromCart(id)}
        onClearCart={() => wvm.clearCart()}
        onPreviewCheckout={(buyer) => wvm.openCheckoutPreview(buyer)}
      />

      <CheckoutModal
        open={wvm.checkoutOpen}
        step={wvm.checkoutStep}
        preview={wvm.checkoutPreview}
        customer={wvm.checkoutCustomer}
        result={wvm.checkoutResult}
        error={wvm.checkoutError}
        isPreviewing={wvm.isPreviewingCheckout}
        isCheckingOut={wvm.isCheckingOut}
        lang={wvm.lang}
        onConfirm={(buyer) => wvm.confirmCheckout(buyer)}
        onBackToCart={() => wvm.backToCart()}
        onClose={() => wvm.closeCheckout()}
      />
    </div>
  );
}
