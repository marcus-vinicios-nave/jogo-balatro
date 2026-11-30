import { useState } from "react";
import { ArrowRight, BookOpen, RefreshCw, ShoppingBag, Sparkles, Ticket } from "lucide-react";
import {
  DICE_EDITIONS,
  DICE_ENHANCEMENTS,
  HAND_MAP,
  PLANETS,
  POWER_UP_MAP,
  VOUCHERS,
} from "../game/constants";
import { pickLoc, t } from "../i18n/translations";
import { DieFace } from "./dices";

export default function ShopView({
  runState,
  langCode = "pt",
  onBuyPowerUp,
  onBuyPlanet,
  onBuyForge,
  onBuyVoucher,
  onRerollShop,
  onNextPhase,
}) {
  const shop = runState.shopState;
  const [pendingForge, setPendingForge] = useState(null);

  if (!shop) return null;

  const slotsFull = runState.powerUps.length >= runState.maxPowerUpSlots;

  const renderForgeName = (offer) => {
    if (offer.kind === "enhancement") {
      return pickLoc(DICE_ENHANCEMENTS[offer.value]?.name, langCode);
    }
    return pickLoc(DICE_EDITIONS[offer.value]?.name, langCode);
  };

  const renderForgeDesc = (offer) => {
    if (offer.kind === "enhancement") {
      return pickLoc(DICE_ENHANCEMENTS[offer.value]?.desc, langCode);
    }
    return pickLoc(DICE_EDITIONS[offer.value]?.desc, langCode);
  };

  return (
    <section className="bd-shop-panel">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 28, display: "flex", alignItems: "center", gap: 10, color: "#93c5fd" }}>
            <ShoppingBag size={26} /> {t(langCode, "shop.title")}
          </h2>
          <p style={{ margin: "4px 0 0", color: "#cbd5e1", fontSize: 15 }}>
            {t(langCode, "shop.subtitle")}
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            className="bd-btn bd-btn-orange"
            disabled={runState.money < shop.rerollCost}
            onClick={onRerollShop}
          >
            <RefreshCw size={18} /> {t(langCode, "shop.rerollShop", { cost: shop.rerollCost })}
          </button>

          <button type="button" className="bd-btn bd-btn-green" onClick={onNextPhase}>
            {t(langCode, "shop.nextPhase")} <ArrowRight size={18} />
          </button>
        </div>
      </div>

      {/* Die Target Picker when applying a Dice Forge mod */}
      {pendingForge && (
        <div
          className="bd-panel-box"
          style={{ borderColor: "#facc15", background: "#141c27", padding: 16 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <strong style={{ fontSize: 18, color: "#fde047" }}>
              {t(langCode, "shop.applyToDie")} — {renderForgeName(pendingForge)}
            </strong>
            <button
              type="button"
              className="bd-btn bd-btn-slate bd-btn-sm"
              onClick={() => setPendingForge(null)}
            >
              {t(langCode, "shop.cancel")}
            </button>
          </div>
          <div style={{ display: "flex", gap: 18, flexWrap: "wrap", justifyContent: "center" }}>
            {runState.dice.map((d, idx) => (
              <div key={idx} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <DieFace
                  die={d}
                  size="sm"
                  langCode={langCode}
                  onClick={() => {
                    onBuyForge(pendingForge, idx);
                    setPendingForge(null);
                  }}
                />
                <button
                  type="button"
                  className="bd-btn bd-btn-blue bd-btn-sm"
                  onClick={() => {
                    onBuyForge(pendingForge, idx);
                    setPendingForge(null);
                  }}
                >
                  {t(langCode, "table.dieLabel", { num: idx + 1 })}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Power-Ups */}
      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#fde047", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
          <Sparkles size={16} /> {t(langCode, "shop.powerUpsSection")}
        </div>
        <div className="bd-shop-grid">
          {shop.powerUpOffers.map((offer) => {
            const def = POWER_UP_MAP[offer.powerUpId];
            if (!def) return null;
            const cantAfford = runState.money < offer.cost;
            return (
              <div key={offer.offerId} className="bd-shop-item" style={{ borderColor: def.accent }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                    <span className="bd-joker-badge" style={{ background: def.accent }}>
                      {def.badge}
                    </span>
                    <span className={`bd-rarity-tag rarity-${def.rarity}`}>{def.rarity}</span>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{pickLoc(def.name, langCode)}</div>
                  <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 4 }}>
                    {pickLoc(def.desc, langCode)}
                  </div>
                </div>
                <button
                  type="button"
                  className="bd-btn bd-btn-blue bd-btn-sm"
                  disabled={offer.sold || cantAfford || slotsFull}
                  onClick={() => onBuyPowerUp(offer)}
                >
                  {offer.sold
                    ? t(langCode, "shop.sold")
                    : slotsFull
                      ? t(langCode, "shop.slotsFull")
                      : cantAfford
                        ? `${t(langCode, "shop.noMoney")} ($${offer.cost})`
                        : t(langCode, "shop.buy", { cost: offer.cost })}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hand Manuals & Dice Forge */}
      <div>
        <div style={{ fontSize: 15, fontWeight: 700, color: "#7dd3fc", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
          <BookOpen size={16} /> {t(langCode, "shop.upgradesSection")}
        </div>
        <div className="bd-shop-grid">
          {shop.upgradeOffers.map((offer) => {
            const cantAfford = runState.money < offer.cost;

            if (offer.type === "planet") {
              const planet = PLANETS.find((p) => p.id === offer.planetId);
              const hand = HAND_MAP[offer.handId];
              return (
                <div key={offer.offerId} className="bd-shop-item" style={{ borderColor: "#38bdf8" }}>
                  <div>
                    <div style={{ fontSize: 12, color: "#7dd3fc", fontWeight: 700 }}>
                      {pickLoc(hand?.name, langCode)} (Nív. {runState.handLevels[offer.handId] || 1} →{" "}
                      {(runState.handLevels[offer.handId] || 1) + 1})
                    </div>
                    <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>
                      {pickLoc(planet?.name, langCode)}
                    </div>
                    <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 4 }}>
                      +{hand?.levelChips} Chips & +{hand?.levelMult} Mult
                    </div>
                  </div>
                  <button
                    type="button"
                    className="bd-btn bd-btn-purple bd-btn-sm"
                    disabled={offer.sold || cantAfford}
                    onClick={() => onBuyPlanet(offer)}
                  >
                    {offer.sold
                      ? t(langCode, "shop.sold")
                      : cantAfford
                        ? `${t(langCode, "shop.noMoney")} ($${offer.cost})`
                        : t(langCode, "shop.buy", { cost: offer.cost })}
                  </button>
                </div>
              );
            }

            return (
              <div key={offer.offerId} className="bd-shop-item" style={{ borderColor: "#c084fc" }}>
                <div>
                  <div style={{ fontSize: 12, color: "#e9d5ff", fontWeight: 700 }}>
                    FORJA 3d6
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>
                    {renderForgeName(offer)}
                  </div>
                  <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 4 }}>
                    {renderForgeDesc(offer)}
                  </div>
                </div>
                <button
                  type="button"
                  className="bd-btn bd-btn-purple bd-btn-sm"
                  disabled={offer.sold || cantAfford}
                  onClick={() => setPendingForge(offer)}
                >
                  {offer.sold
                    ? t(langCode, "shop.sold")
                    : cantAfford
                      ? `${t(langCode, "shop.noMoney")} ($${offer.cost})`
                      : t(langCode, "shop.buy", { cost: offer.cost })}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Voucher */}
      {shop.voucherOffer && (
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#fb923c", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
            <Ticket size={16} /> {t(langCode, "shop.voucherSection")}
          </div>
          {(() => {
            const vOffer = shop.voucherOffer;
            const voucher = VOUCHERS.find((v) => v.id === vOffer.voucherId);
            const cantAfford = runState.money < vOffer.cost;
            if (!voucher) return null;
            return (
              <div className="bd-shop-item" style={{ borderColor: "#f59e0b", maxWidth: 340 }}>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{pickLoc(voucher.name, langCode)}</div>
                  <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 4 }}>
                    {pickLoc(voucher.desc, langCode)}
                  </div>
                </div>
                <button
                  type="button"
                  className="bd-btn bd-btn-orange bd-btn-sm"
                  disabled={vOffer.sold || cantAfford}
                  onClick={() => onBuyVoucher(vOffer)}
                >
                  {vOffer.sold
                    ? t(langCode, "shop.sold")
                    : cantAfford
                      ? `${t(langCode, "shop.noMoney")} ($${vOffer.cost})`
                      : t(langCode, "shop.buy", { cost: vOffer.cost })}
                </button>
              </div>
            );
          })()}
        </div>
      )}
    </section>
  );
}
