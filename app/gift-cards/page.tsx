"use client";

import { useState, useMemo } from "react";
import { mockGiftCards, GiftCard } from "@/lib/data";
import { IssueGiftCardModal } from "@/components/gift-cards/issue-gift-card-modal";
import { GiftCardDetailModal } from "@/components/gift-cards/gift-card-detail-modal";
import { Button } from "@/components/ui/button";
import {
  Gift,
  Search,
  Plus,
  Download,
  TrendingUp,
  CreditCard,
  Users,
  DollarSign,
  Eye,
  Copy,
  CheckCircle2,
  Sparkles,
  Calendar,
  ChevronDown,
  X,
} from "lucide-react";

type GiftCardStatusFilter = "all" | "active" | "used" | "expired" | "cancelled";
type GiftCardDesignFilter = "all" | "cafe" | "flowers" | "books" | "custom";

export default function GiftCardsPage() {
  const [giftCards, setGiftCards] = useState<GiftCard[]>(mockGiftCards);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<GiftCardStatusFilter>("all");
  const [selectedDesign, setSelectedDesign] = useState<GiftCardDesignFilter>("all");
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [selectedCard, setSelectedCard] = useState<GiftCard | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Filter gift cards
  const filteredCards = useMemo(() => {
    return giftCards.filter((card) => {
      const matchesSearch =
        card.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.issuedTo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = selectedStatus === "all" || card.status === selectedStatus;
      const matchesDesign = selectedDesign === "all" || card.design === selectedDesign;
      return matchesSearch && matchesStatus && matchesDesign;
    });
  }, [giftCards, searchQuery, selectedStatus, selectedDesign]);

  // Stats
  const stats = useMemo(() => {
    const totalValue = giftCards.reduce((sum, card) => sum + card.balance, 0);
    const totalRedeemed = giftCards.reduce((sum, card) => sum + (card.initialValue - card.balance), 0);

    return {
      totalIssued: giftCards.length,
      activeCards: giftCards.filter((c) => c.status === "active").length,
      totalValue,
      redeemedValue: totalRedeemed,
    };
  }, [giftCards]);

  const designColors = {
    cafe: "from-amber-500 via-orange-500 to-red-500",
    flowers: "from-pink-500 via-rose-500 to-fuchsia-500",
    books: "from-blue-500 via-indigo-500 to-purple-500",
    custom: "from-gray-400 to-gray-600",
  };

  const handleCardClick = (card: GiftCard) => {
    setSelectedCard(card);
    setIsDetailModalOpen(true);
  };

  const handleIssueCard = (cardData: Omit<GiftCard, "id" | "code" | "usageHistory">) => {
    const sectionPrefix = cardData.design.toUpperCase().substring(0, 3);
    const year = new Date().getFullYear();
    const sequence = String(giftCards.length + 1).padStart(3, "0");

    const newCard: GiftCard = {
      ...cardData,
      id: `gc-${Date.now()}`,
      code: `TRIO-${sectionPrefix}-${year}-${sequence}`,
      usageHistory: [],
    };

    setGiftCards(prevCards => [newCard, ...prevCards]);
  };

  const handleCopyCode = (code: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const activeFiltersCount =
    (selectedStatus !== "all" ? 1 : 0) + (selectedDesign !== "all" ? 1 : 0);

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="p-6 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
                <Gift className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900">Gift Cards</h1>
            </div>
            <p className="text-sm text-gray-600">Create and manage gift cards for your customers</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button
              onClick={() => setIsIssueModalOpen(true)}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Issue Gift Card
            </Button>
          </div>
        </div>

        {/* Stats Cards with Gradient */}
        <div className="grid grid-cols-4 gap-4">
          <div className="relative overflow-hidden bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-5 text-white">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
            <div className="relative">
              <div className="flex items-center gap-2 mb-2">
                <CreditCard className="w-5 h-5" />
                <span className="text-sm font-medium opacity-90">Total Issued</span>
              </div>
              <p className="text-3xl font-bold">{stats.totalIssued}</p>
              <p className="text-xs opacity-75 mt-1">All time</p>
            </div>
          </div>

          <div className="relative overflow-hidden bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-5 text-white">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
            <div className="relative">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-sm font-medium opacity-90">Active Cards</span>
              </div>
              <p className="text-3xl font-bold">{stats.activeCards}</p>
              <p className="text-xs opacity-75 mt-1">Currently active</p>
            </div>
          </div>

          <div className="relative overflow-hidden bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl p-5 text-white">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
            <div className="relative">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="w-5 h-5" />
                <span className="text-sm font-medium opacity-90">Total Value</span>
              </div>
              <p className="text-3xl font-bold">Rs {(stats.totalValue / 1000).toFixed(0)}k</p>
              <p className="text-xs opacity-75 mt-1">Outstanding balance</p>
            </div>
          </div>

          <div className="relative overflow-hidden bg-gradient-to-br from-orange-500 to-red-600 rounded-xl p-5 text-white">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16"></div>
            <div className="relative">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5" />
                <span className="text-sm font-medium opacity-90">Redeemed</span>
              </div>
              <p className="text-3xl font-bold">Rs {(stats.redeemedValue / 1000).toFixed(0)}k</p>
              <p className="text-xs opacity-75 mt-1">Total redeemed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="p-6 bg-white border-b border-gray-200">
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by code, email, or recipient..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) =>
                setSelectedStatus(e.target.value as GiftCardStatusFilter)
              }
              className="appearance-none pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="used">Used</option>
              <option value="expired">Expired</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Design Filter */}
          <div className="relative">
            <select
              value={selectedDesign}
              onChange={(e) =>
                setSelectedDesign(e.target.value as GiftCardDesignFilter)
              }
              className="appearance-none pl-4 pr-10 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white cursor-pointer"
            >
              <option value="all">All Designs</option>
              <option value="cafe">Cafe</option>
              <option value="flowers">Flowers</option>
              <option value="books">Books</option>
              <option value="custom">Custom</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Clear Filters */}
          {activeFiltersCount > 0 && (
            <Button
              variant="outline"
              onClick={() => {
                setSelectedStatus("all");
                setSelectedDesign("all");
              }}
            >
              <X className="w-4 h-4 mr-2" />
              Clear Filters ({activeFiltersCount})
            </Button>
          )}
        </div>
      </div>

      {/* Gift Cards Grid */}
      <div className="flex-1 overflow-auto p-6">
        {filteredCards.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <Gift className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No gift cards found</h3>
            <p className="text-sm text-gray-600 mb-6">
              {searchQuery || selectedStatus !== "all" || selectedDesign !== "all"
                ? "Try adjusting your filters"
                : "Issue your first gift card to get started"}
            </p>
            {!searchQuery && selectedStatus === "all" && selectedDesign === "all" && (
              <Button
                onClick={() => setIsIssueModalOpen(true)}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Issue Gift Card
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCards.map((card) => (
              <div
                key={card.id}
                className="group relative bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer"
                onClick={() => handleCardClick(card)}
              >
                {/* Card Design Preview */}
                <div className={`relative h-48 bg-gradient-to-br ${designColors[card.design as keyof typeof designColors]} p-6`}>
                  <div className="absolute inset-0 bg-black/10"></div>
                  <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20"></div>
                  <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-16 -mb-16"></div>

                  <div className="relative h-full flex flex-col justify-between text-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5" />
                        <span className="text-sm font-medium">TRIO Gift Card</span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        card.status === "active" ? "bg-white/20 backdrop-blur-sm" : "bg-black/20"
                      }`}>
                        {card.status}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs opacity-75 mb-1">Card Code</p>
                      <p className="text-lg font-bold tracking-wider">{card.code}</p>
                    </div>

                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-xs opacity-75">Balance</p>
                        <p className="text-2xl font-bold">Rs {card.balance.toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs opacity-75">of Rs {card.initialValue.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Details */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Users className="w-4 h-4" />
                      <span>{card.issuedTo}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Expires {card.expiryDate.toLocaleDateString()}</span>
                  </div>

                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Used</span>
                      <span>{((1 - card.balance / card.initialValue) * 100).toFixed(0)}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full bg-gradient-to-r ${designColors[card.design as keyof typeof designColors]}`}
                        style={{ width: `${((1 - card.balance / card.initialValue) * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCardClick(card);
                      }}
                    >
                      <Eye className="w-3.5 h-3.5 mr-1.5" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={(e) => handleCopyCode(card.code, e)}
                    >
                      {copiedCode === card.code ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 mr-1.5" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modals */}
      <IssueGiftCardModal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
        onIssue={handleIssueCard}
      />

      <GiftCardDetailModal
        giftCard={selectedCard}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedCard(null);
        }}
      />
    </div>
  );
}
