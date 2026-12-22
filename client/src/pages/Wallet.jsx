import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AccountLayout from "../components/AccountLayout";
import ConfirmModal from "../components/ConfirmModal";
import { API_URL, formatINR } from "../config/api";
import {
  CardIcon,
  CloseIcon,
  EditIcon,
  LockIcon,
  PlusIcon,
  SendIcon,
  SwapIcon,
  TrashIcon,
} from "../components/ui/Icons";
import "./Wallet.css";

function luhnCheck(val) {
  if (!/^\d{13,19}$/.test(val)) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = val.length - 1; i >= 0; i -= 1) {
    let digit = parseInt(val.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export default function Wallet() {
  const { user, updateUser, notify, loading, fetchUser } = useAuth();

  const [processing, setProcessing] = useState(false);
  const [showAddMoneyModal, setShowAddMoneyModal] = useState(false);
  const [showAddMoneyConfirmModal, setShowAddMoneyConfirmModal] = useState(false);
  const [showSendMoneyModal, setShowSendMoneyModal] = useState(false);
  const [amount, setAmount] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [cardDetails, setCardDetails] = useState({ number: "", expiry: "", cvv: "" });
  const [saveCard, setSaveCard] = useState(false);
  const [selectedCard, setSelectedCard] = useState("new");
  const [filterType, setFilterType] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [cardToDelete, setCardToDelete] = useState(null);
  const [showEditCardModal, setShowEditCardModal] = useState(false);
  const [cardToEdit, setCardToEdit] = useState(null);
  const [newExpiry, setNewExpiry] = useState("");
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [newLimit, setNewLimit] = useState("");
  const [showTransferCardModal, setShowTransferCardModal] = useState(false);
  const [sourceCard, setSourceCard] = useState("");
  const [destCard, setDestCard] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [showPinSetModal, setShowPinSetModal] = useState(false);
  const [newPin, setNewPin] = useState("");

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    const anyModalOpen =
      showAddMoneyModal ||
      showAddMoneyConfirmModal ||
      showSendMoneyModal ||
      showEditCardModal ||
      showLimitModal ||
      showTransferCardModal ||
      showPinSetModal;
    if (!anyModalOpen) return;

    const onKey = (e) => {
      if (e.key === "Escape" && !processing) {
        setShowAddMoneyModal(false);
        setShowAddMoneyConfirmModal(false);
        setShowSendMoneyModal(false);
        setShowEditCardModal(false);
        setShowLimitModal(false);
        setShowTransferCardModal(false);
        setShowPinSetModal(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [
    showAddMoneyModal,
    showAddMoneyConfirmModal,
    showSendMoneyModal,
    showEditCardModal,
    showLimitModal,
    showTransferCardModal,
    showPinSetModal,
    processing,
  ]);

  const handleAddMoney = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      return notify("Please enter a valid amount", "error");
    }

    if (selectedCard === "new") {
      const cleanNumber = cardDetails.number.replace(/[\s-]/g, "");
      if (!/^\d{13,19}$/.test(cleanNumber)) {
        return notify("Card number must be 13–19 digits", "error");
      }
      if (!luhnCheck(cleanNumber)) {
        return notify("Invalid card number", "error");
      }
      if (!cardDetails.expiry.trim() || !cardDetails.cvv.trim()) {
        return notify("Please fill all card details", "error");
      }
      setCardDetails((prev) => ({ ...prev, number: cleanNumber }));
    }

    setShowAddMoneyModal(false);
    setShowAddMoneyConfirmModal(true);
  };

  const confirmAddMoneyTransaction = async () => {
    setProcessing(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      let description = "";
      if (selectedCard === "new") {
        description = `Added funds via Card ending in ${cardDetails.number ? cardDetails.number.slice(-4) : "XXXX"}`;
      } else {
        const card = user.savedCards?.find((c) => c._id === selectedCard);
        if (!card) {
          notify("Selected card not found", "error");
          setProcessing(false);
          return;
        }
        description = `Added funds via Saved ${card.brand || "Card"} ending in ${card.last4}`;
      }

      const { data } = await axios.post(
        `${API_URL}/api/users/wallet/add`,
        {
          amount: Number(amount),
          description,
          cardDetails: selectedCard === "new" ? cardDetails : null,
          saveCard: selectedCard === "new" ? saveCard : false,
          cardId: selectedCard !== "new" ? selectedCard : null,
        },
        config
      );

      updateUser(data);
      await fetchUser();
      notify("Funds added successfully!");
      setShowAddMoneyConfirmModal(false);
      setAmount("");
      setCardDetails({ number: "", expiry: "", cvv: "" });
      setSaveCard(false);
      setSelectedCard("new");
    } catch (error) {
      notify(
        error.response?.data?.message || "Failed to add funds. Please check your connection.",
        "error"
      );
    } finally {
      setProcessing(false);
    }
  };

  const confirmDeleteCard = async () => {
    if (!cardToDelete) return;
    setProcessing(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.delete(
        `${API_URL}/api/users/wallet/cards/${cardToDelete}`,
        config
      );
      updateUser(data);
      await fetchUser();
      if (selectedCard === cardToDelete) setSelectedCard("new");
      notify("Card removed successfully");
      setCardToDelete(null);
    } catch (error) {
      notify(error.response?.data?.message || "Failed to delete card.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleEditCard = (card) => {
    setCardToEdit(card);
    setNewExpiry(card.expiry || "");
    setShowEditCardModal(true);
  };

  const confirmEditCard = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.put(
        `${API_URL}/api/users/wallet/cards/${cardToEdit._id}`,
        { expiry: newExpiry },
        config
      );
      updateUser(data);
      await fetchUser();
      notify("Card updated successfully");
      setShowEditCardModal(false);
    } catch (error) {
      notify(error.response?.data?.message || "Failed to update card.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleSendMoney = async (e) => {
    e.preventDefault();
    if (!sendAmount || Number(sendAmount) <= 0) {
      return notify("Please enter a valid amount", "error");
    }
    if (!recipientEmail.trim()) {
      return notify("Please enter recipient email", "error");
    }
    setProcessing(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.post(
        `${API_URL}/api/users/wallet/send`,
        { email: recipientEmail.trim(), amount: Number(sendAmount) },
        config
      );
      updateUser(data);
      await fetchUser();
      notify(`Sent ${formatINR(sendAmount)} to ${recipientEmail.trim()}`);
      setShowSendMoneyModal(false);
      setSendAmount("");
      setRecipientEmail("");
    } catch (error) {
      notify(error.response?.data?.message || "Failed to send money.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleUpdateLimit = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.put(
        `${API_URL}/api/users/wallet/limit`,
        { limit: newLimit },
        config
      );
      updateUser(data);
      await fetchUser();
      notify("Transaction limit updated");
      setShowLimitModal(false);
    } catch (error) {
      notify(error.response?.data?.message || "Failed to update limit.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleCardTransfer = async (e) => {
    e.preventDefault();
    if (sourceCard === destCard) {
      return notify("Source and destination cards must be different", "error");
    }
    if (!transferAmount || Number(transferAmount) <= 0) {
      return notify("Invalid amount", "error");
    }
    setProcessing(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.post(
        `${API_URL}/api/users/wallet/transfer-card`,
        {
          sourceCardId: sourceCard,
          destCardId: destCard,
          amount: Number(transferAmount),
        },
        config
      );
      updateUser(data);
      await fetchUser();
      notify("Transfer successful");
      setShowTransferCardModal(false);
      setTransferAmount("");
    } catch (error) {
      notify(error.response?.data?.message || "Transfer failed.", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleSetPin = async (e) => {
    e.preventDefault();
    if (!newPin || newPin.length !== 4) {
      return notify("PIN must be 4 digits", "error");
    }
    setProcessing(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.put(
        `${API_URL}/api/users/profile`,
        { walletPin: newPin },
        config
      );
      updateUser(data);
      notify("Wallet PIN updated successfully");
      setShowPinSetModal(false);
    } catch {
      notify("Failed to update PIN", "error");
    } finally {
      setProcessing(false);
    }
  };

  if (loading && !user) {
    return (
      <AccountLayout>
        <p style={{ color: "var(--text-muted)" }}>Loading wallet details...</p>
      </AccountLayout>
    );
  }

  if (!user) {
    const token = localStorage.getItem("token");
    if (token) {
      return (
        <div className="container">
          <div className="state-card">
            <h2>Unable to load wallet data</h2>
            <p>We couldn&apos;t fetch your latest wallet details right now.</p>
            <div style={{ display: "flex", gap: "0.75rem", justifyContent: "center" }}>
              <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
                Retry
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  localStorage.removeItem("token");
                  localStorage.removeItem("user");
                  window.location.href = "/login";
                }}
              >
                Sign In Again
              </button>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="container">
        <div className="state-card">
          <div className="state-icon"><LockIcon size={24} /></div>
          <h2>Sign in to view your wallet</h2>
          <p>Manage your We Sell Pay balance, saved cards, and transfers.</p>
          <Link to="/login" className="btn btn-primary">Sign In</Link>
        </div>
      </div>
    );
  }

  const filteredHistory = [...(user.walletHistory || [])]
    .reverse()
    .filter((t) => (filterType === "all" ? true : t.type === filterType));
  const totalPages = Math.max(1, Math.ceil(filteredHistory.length / itemsPerPage));
  const pageItems = filteredHistory.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <AccountLayout>
      <div className="page-header">
        <div>
          <h1>My Wallet</h1>
          <p>Manage your We Sell Pay balance, saved cards, limits, and PIN.</p>
        </div>
        <Link to="/wallet-history" className="btn btn-secondary btn-sm">
          Full Wallet History
        </Link>
      </div>

      <section className="wallet-balance-card">
        <div className="wallet-balance-top">
          <div>
            <div className="wallet-balance-label">Available Balance</div>
            <div className="wallet-balance-display">
              {formatINR(user.walletBalance || 0)}
            </div>
          </div>
          <div className="wallet-limit-meta">
            <span>Limit: {formatINR(user.transactionLimit || 10000)}</span>
            <button
              type="button"
              className="wallet-chip-btn"
              onClick={() => {
                setNewLimit(user.transactionLimit || 10000);
                setShowLimitModal(true);
              }}
            >
              Edit Limit
            </button>
            <button
              type="button"
              className="wallet-chip-btn"
              onClick={() => {
                setNewPin("");
                setShowPinSetModal(true);
              }}
            >
              {user.walletPin ? "Change PIN" : "Set PIN"}
            </button>
          </div>
        </div>

        <div className="wallet-actions">
          <button
            type="button"
            className="btn btn-wallet-primary"
            onClick={() => setShowAddMoneyModal(true)}
          >
            <PlusIcon size={16} /> Add Funds
          </button>
          <button
            type="button"
            className="btn btn-wallet-outline"
            onClick={() => setShowSendMoneyModal(true)}
          >
            <SendIcon size={15} /> Send Money
          </button>
          <button
            type="button"
            className="btn btn-wallet-outline"
            onClick={() => setShowTransferCardModal(true)}
          >
            <SwapIcon size={15} /> Card Transfer
          </button>
        </div>
      </section>

      <section className="wallet-section">
        <div className="wallet-section-header">
          <h2>Saved Cards</h2>
        </div>

        {!user.savedCards || user.savedCards.length === 0 ? (
          <p style={{ color: "var(--text-muted)", margin: 0, fontSize: "0.9rem" }}>
            No saved cards yet. Save a card when adding funds for quicker top-ups.
          </p>
        ) : (
          <div className="saved-cards-grid">
            {user.savedCards.map((card) => (
              <div key={card._id} className="saved-card-item">
                <div>
                  <div className="saved-card-brand" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                    <CardIcon size={14} /> {card.brand || "Card"}
                  </div>
                  <div className="saved-card-number">•••• •••• •••• {card.last4}</div>
                  <div className="saved-card-expiry">Expires {card.expiry || "N/A"}</div>
                </div>
                <div className="saved-card-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleEditCard(card)}
                  >
                    <EditIcon size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-outline btn-sm"
                    onClick={() => setCardToDelete(card._id)}
                  >
                    <TrashIcon size={13} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="wallet-section">
        <div className="wallet-section-header">
          <h2>Transaction History</h2>
          <select
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setCurrentPage(1);
            }}
            style={{ width: "auto", minWidth: "170px" }}
            aria-label="Filter transactions"
          >
            <option value="all">All Transactions</option>
            <option value="credit">Credits (+)</option>
            <option value="debit">Debits (−)</option>
          </select>
        </div>

        {pageItems.length === 0 ? (
          <p style={{ color: "var(--text-muted)", margin: 0, fontSize: "0.9rem" }}>
            No matching transactions found.
          </p>
        ) : (
          <>
            <div className="transaction-list">
              {pageItems.map((tx, index) => (
                <div key={tx._id || `${tx.date}-${index}`} className="transaction-row">
                  <div>
                    <div className="transaction-desc">{tx.description}</div>
                    <div className="transaction-date">
                      {tx.date ? new Date(tx.date).toLocaleDateString("en-IN") : ""}
                    </div>
                  </div>
                  <div className={`transaction-amount ${tx.type}`}>
                    {tx.type === "credit" ? "+" : "−"}
                    {formatINR(tx.amount || 0)}
                  </div>
                </div>
              ))}
            </div>

            {filteredHistory.length > itemsPerPage && (
              <div className="wallet-pagination">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <span style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {showAddMoneyModal && (
        <div className="modal-overlay" onClick={() => setShowAddMoneyModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Add Funds</h3>
              <button type="button" className="modal-close" onClick={() => setShowAddMoneyModal(false)} aria-label="Close">
                <CloseIcon size={18} />
              </button>
            </div>
            <form onSubmit={handleAddMoney}>
              <div className="form-group">
                <label htmlFor="add-amount">Amount (₹)</label>
                <input
                  id="add-amount"
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>

              {user.savedCards && user.savedCards.length > 0 && (
                <div className="form-group">
                  <label htmlFor="select-card">Payment Card</label>
                  <select
                    id="select-card"
                    value={selectedCard}
                    onChange={(e) => setSelectedCard(e.target.value)}
                  >
                    <option value="new">Use New Card</option>
                    {user.savedCards.map((card) => (
                      <option key={card._id} value={card._id}>
                        {card.brand || "Card"} ending in {card.last4}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedCard === "new" && (
                <>
                  <div className="form-group">
                    <label htmlFor="card-num">Card Number</label>
                    <input
                      id="card-num"
                      type="text"
                      maxLength="24"
                      placeholder="4242 4242 4242 4242"
                      value={cardDetails.number}
                      onChange={(e) => setCardDetails({ ...cardDetails, number: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="card-exp">Expiry</label>
                      <input
                        id="card-exp"
                        type="text"
                        placeholder="MM/YY"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="card-cvv">CVV</label>
                      <input
                        id="card-cvv"
                        type="password"
                        maxLength="4"
                        placeholder="123"
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="wallet-checkbox-row">
                    <input
                      type="checkbox"
                      id="saveCard"
                      checked={saveCard}
                      onChange={(e) => setSaveCard(e.target.checked)}
                    />
                    <label htmlFor="saveCard">Save this card for future use</label>
                  </div>
                </>
              )}

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddMoneyModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={processing}>
                  {processing ? "Processing..." : "Continue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddMoneyConfirmModal && (
        <div className="modal-overlay" onClick={() => !processing && setShowAddMoneyConfirmModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Confirm Top-Up</h3>
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.94rem" }}>
              Add <strong>{formatINR(amount)}</strong> to your We Sell Pay balance?
            </p>
            {selectedCard === "new" && (
              <p style={{ color: "var(--text-muted)", fontSize: "0.86rem" }}>
                Card ending in •••• {cardDetails.number.slice(-4)}
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={processing}
                onClick={() => {
                  setShowAddMoneyConfirmModal(false);
                  setShowAddMoneyModal(true);
                }}
              >
                Back
              </button>
              <button
                type="button"
                className="btn btn-primary"
                disabled={processing}
                onClick={confirmAddMoneyTransaction}
              >
                {processing ? "Processing..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showSendMoneyModal && (
        <div className="modal-overlay" onClick={() => setShowSendMoneyModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Send Money</h3>
              <button type="button" className="modal-close" onClick={() => setShowSendMoneyModal(false)} aria-label="Close">
                <CloseIcon size={18} />
              </button>
            </div>
            <form onSubmit={handleSendMoney}>
              <div className="form-group">
                <label htmlFor="send-email">Recipient Email</label>
                <input
                  id="send-email"
                  type="email"
                  placeholder="user@example.com"
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="send-amount">Amount (₹)</label>
                <input
                  id="send-amount"
                  type="number"
                  min="1"
                  value={sendAmount}
                  onChange={(e) => setSendAmount(e.target.value)}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowSendMoneyModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={processing}>
                  {processing ? "Sending..." : "Send"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={!!cardToDelete}
        title="Remove Saved Card?"
        message="Are you sure you want to remove this saved card? This action cannot be undone."
        confirmText="Remove"
        danger
        loading={processing}
        onConfirm={confirmDeleteCard}
        onCancel={() => setCardToDelete(null)}
      />

      {showEditCardModal && (
        <div className="modal-overlay" onClick={() => setShowEditCardModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Edit Card Expiry</h3>
              <button type="button" className="modal-close" onClick={() => setShowEditCardModal(false)} aria-label="Close">
                <CloseIcon size={18} />
              </button>
            </div>
            <form onSubmit={confirmEditCard}>
              <div className="form-group">
                <label htmlFor="edit-expiry">New Expiry (MM/YY)</label>
                <input
                  id="edit-expiry"
                  type="text"
                  value={newExpiry}
                  onChange={(e) => setNewExpiry(e.target.value)}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowEditCardModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={processing}>
                  {processing ? "Updating..." : "Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showLimitModal && (
        <div className="modal-overlay" onClick={() => setShowLimitModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Set Transaction Limit</h3>
              <button type="button" className="modal-close" onClick={() => setShowLimitModal(false)} aria-label="Close">
                <CloseIcon size={18} />
              </button>
            </div>
            <form onSubmit={handleUpdateLimit}>
              <div className="form-group">
                <label htmlFor="new-limit">Limit Amount (₹)</label>
                <input
                  id="new-limit"
                  type="number"
                  min="1"
                  value={newLimit}
                  onChange={(e) => setNewLimit(e.target.value)}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowLimitModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={processing}>
                  {processing ? "Updating..." : "Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTransferCardModal && (
        <div className="modal-overlay" onClick={() => setShowTransferCardModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Transfer Between Cards</h3>
              <button type="button" className="modal-close" onClick={() => setShowTransferCardModal(false)} aria-label="Close">
                <CloseIcon size={18} />
              </button>
            </div>
            <form onSubmit={handleCardTransfer}>
              <div className="form-group">
                <label htmlFor="src-card">Source Card</label>
                <select
                  id="src-card"
                  value={sourceCard}
                  onChange={(e) => setSourceCard(e.target.value)}
                  required
                >
                  <option value="">Select Source</option>
                  {user.savedCards?.map((card) => (
                    <option key={card._id} value={card._id}>
                      {card.brand || "Card"} (••{card.last4}) — {formatINR(card.balance || 0)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="dst-card">Destination Card</label>
                <select
                  id="dst-card"
                  value={destCard}
                  onChange={(e) => setDestCard(e.target.value)}
                  required
                >
                  <option value="">Select Destination</option>
                  {user.savedCards
                    ?.filter((c) => c._id !== sourceCard)
                    .map((card) => (
                      <option key={card._id} value={card._id}>
                        {card.brand || "Card"} (••{card.last4}) — {formatINR(card.balance || 0)}
                      </option>
                    ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="xfer-amount">Amount (₹)</label>
                <input
                  id="xfer-amount"
                  type="number"
                  min="1"
                  value={transferAmount}
                  onChange={(e) => setTransferAmount(e.target.value)}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTransferCardModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={processing}>
                  {processing ? "Transferring..." : "Transfer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPinSetModal && (
        <div className="modal-overlay" onClick={() => setShowPinSetModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{user.walletPin ? "Change Wallet PIN" : "Set Wallet PIN"}</h3>
              <button type="button" className="modal-close" onClick={() => setShowPinSetModal(false)} aria-label="Close">
                <CloseIcon size={18} />
              </button>
            </div>
            <form onSubmit={handleSetPin}>
              <div className="form-group">
                <label htmlFor="wallet-pin">4-Digit PIN</label>
                <input
                  id="wallet-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength="4"
                  placeholder="1234"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPinSetModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={processing}>
                  {processing ? "Saving..." : "Save PIN"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AccountLayout>
  );
}
