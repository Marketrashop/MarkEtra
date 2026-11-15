-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "public"."ActivityLogAction" AS ENUM ('DEPOSIT_APPROVED', 'DEPOSIT_REJECTED', 'WITHDRAWAL_APPROVED', 'WITHDRAWAL_REJECTED', 'USER_CREATED', 'USER_UPDATED', 'WALLET_CREDIT', 'WALLET_DEBIT', 'PROFIT_CREDIT', 'PROFIT_DEBIT', 'ORDER_PAYMENT_APPROVED', 'ORDER_PAYMENT_REJECTED', 'ORDER_STATUS_UPDATED');

-- CreateEnum
CREATE TYPE "public"."AffiliateInterestStatus" AS ENUM ('PENDING', 'NEGOTIATING', 'ACCEPTED', 'REJECTED');

-- CreateEnum
CREATE TYPE "public"."AffiliateListingStatus" AS ENUM ('ACTIVE', 'PAUSED');

-- CreateEnum
CREATE TYPE "public"."AffiliatePublicationStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "public"."AffiliateTransactionStatus" AS ENUM ('AWAITING_PAYMENT', 'IN_ESCROW', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "public"."AuthRequestType" AS ENUM ('EMAIL_VERIFICATION_RESEND', 'PASSWORD_RESET');

-- CreateEnum
CREATE TYPE "public"."CartItemStatus" AS ENUM ('CART', 'SAVED_FOR_LATER');

-- CreateEnum
CREATE TYPE "public"."DepositStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "public"."KycDocumentType" AS ENUM ('NATIONAL_ID', 'PASSPORT', 'DRIVERS_LICENSE');

-- CreateEnum
CREATE TYPE "public"."KycStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "public"."NotificationType" AS ENUM ('DEPOSIT_APPROVED', 'DEPOSIT_REJECTED', 'WITHDRAWAL_APPROVED', 'WITHDRAWAL_REJECTED', 'SYSTEM', 'WALLET_UPDATED', 'AFFILIATE_PRODUCT_SUBMITTED', 'AFFILIATE_PRODUCT_APPROVED', 'AFFILIATE_PRODUCT_REJECTED', 'AFFILIATE_PRODUCT_PUBLISHED', 'AFFILIATE_INTEREST_RECEIVED', 'AFFILIATE_NEGOTIATION_MESSAGE', 'AFFILIATE_OFFER_ACCEPTED', 'AFFILIATE_PAYMENT_CONFIRMED', 'AFFILIATE_ESCROW_STARTED', 'AFFILIATE_ORDER_COMPLETED', 'AFFILIATE_COMMISSION_CREDITED');

-- CreateEnum
CREATE TYPE "public"."OrderPaymentStatus" AS ENUM ('PENDING', 'PAID', 'FAILED');

-- CreateEnum
CREATE TYPE "public"."OrderStatus" AS ENUM ('PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'NEAR_DESTINATION');

-- CreateEnum
CREATE TYPE "public"."PaymentMethod" AS ENUM ('WALLET', 'CRYPTO');

-- CreateEnum
CREATE TYPE "public"."ProcessingFeeType" AS ENUM ('FIXED', 'PERCENTAGE');

-- CreateEnum
CREATE TYPE "public"."ProductStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "public"."ProductVariantType" AS ENUM ('DEFAULT', 'COLOR', 'STORAGE', 'MATERIAL', 'PACK_SIZE', 'STYLE', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."PromoDiscountType" AS ENUM ('PERCENTAGE', 'FIXED_AMOUNT');

-- CreateEnum
CREATE TYPE "public"."PromoRedemptionStatus" AS ENUM ('RESERVED', 'REDEEMED', 'RELEASED');

-- CreateEnum
CREATE TYPE "public"."SubscriptionStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "public"."UserRole" AS ENUM ('USER', 'ADMIN');

-- CreateEnum
CREATE TYPE "public"."UserStatus" AS ENUM ('PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DEACTIVATED', 'PENDING_DELETION');

-- CreateEnum
CREATE TYPE "public"."WalletTransactionType" AS ENUM ('DEPOSIT', 'WITHDRAWAL', 'TRADE_PROFIT', 'TRADE_LOSS', 'BONUS', 'ADJUSTMENT', 'CREDIT', 'DEBIT');

-- CreateEnum
CREATE TYPE "public"."WithdrawalBalanceType" AS ENUM ('WALLET', 'PROFIT', 'AFFILIATE');

-- CreateEnum
CREATE TYPE "public"."WithdrawalMethodType" AS ENUM ('CRYPTO', 'BANK');

-- CreateEnum
CREATE TYPE "public"."WithdrawalStatus" AS ENUM ('PENDING', 'PROCESSING', 'COMPLETED', 'REJECTED');

-- CreateTable
CREATE TABLE "public"."ActivityLog" (
    "id" UUID NOT NULL,
    "adminId" UUID NOT NULL,
    "action" "public"."ActivityLogAction" NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "link" TEXT,

    CONSTRAINT "ActivityLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Address" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "fullName" VARCHAR(200) NOT NULL,
    "phoneNumber" VARCHAR(20) NOT NULL,
    "alternatePhoneNumber" VARCHAR(20),
    "addressLine1" VARCHAR(255) NOT NULL,
    "addressLine2" VARCHAR(255),
    "city" VARCHAR(100) NOT NULL,
    "state" VARCHAR(100),
    "country" VARCHAR(100) NOT NULL,
    "postalCode" VARCHAR(20),
    "label" VARCHAR(50),
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Address_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AffiliateInterest" (
    "id" TEXT NOT NULL,
    "affiliateListingId" TEXT NOT NULL,
    "testBuyerId" TEXT NOT NULL,
    "status" "public"."AffiliateInterestStatus" NOT NULL DEFAULT 'PENDING',
    "offeredPrice" DECIMAL(18,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AffiliateInterest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AffiliateListing" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "status" "public"."AffiliateListingStatus" NOT NULL DEFAULT 'PAUSED',
    "totalSales" INTEGER NOT NULL DEFAULT 0,
    "totalRevenue" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "totalCommission" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "lastSaleAt" TIMESTAMP(3),
    "publishedAt" TIMESTAMP(3),
    "removedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "publicationStatus" "public"."AffiliatePublicationStatus" NOT NULL DEFAULT 'DRAFT',
    "rejectionReason" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "submittedAt" TIMESTAMP(3),

    CONSTRAINT "AffiliateListing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AffiliateNegotiationMessage" (
    "id" TEXT NOT NULL,
    "interestId" TEXT NOT NULL,
    "senderUserId" UUID NOT NULL,
    "message" TEXT NOT NULL,
    "offeredPrice" DECIMAL(18,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "imageKey" TEXT,
    "imageUrl" TEXT,

    CONSTRAINT "AffiliateNegotiationMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AffiliateTestBuyer" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "imageKey" TEXT,
    "phone" VARCHAR(20) NOT NULL,
    "email" VARCHAR(320),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AffiliateTestBuyer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AffiliateTransaction" (
    "id" TEXT NOT NULL,
    "interestId" TEXT NOT NULL,
    "agreedPrice" DECIMAL(18,2) NOT NULL,
    "commissionRate" DECIMAL(5,2) NOT NULL,
    "commissionAmount" DECIMAL(18,2) NOT NULL,
    "status" "public"."AffiliateTransactionStatus" NOT NULL DEFAULT 'AWAITING_PAYMENT',
    "paidAt" TIMESTAMP(3),
    "escrowedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AffiliateTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."AuthRequestLog" (
    "id" UUID NOT NULL,
    "type" "public"."AuthRequestType" NOT NULL,
    "userId" UUID,
    "identifierHash" VARCHAR(64) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuthRequestLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Cart" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CartItem" (
    "id" TEXT NOT NULL,
    "cartId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "status" "public"."CartItemStatus" NOT NULL DEFAULT 'CART',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" UUID,
    "variantSizeId" TEXT,

    CONSTRAINT "CartItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Deposit" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "depositMethodId" UUID NOT NULL,
    "reviewedById" UUID,
    "amount" DECIMAL(18,2) NOT NULL,
    "reference" VARCHAR(100) NOT NULL,
    "receiptUrl" TEXT,
    "status" "public"."DepositStatus" NOT NULL DEFAULT 'PENDING',
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Deposit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."DepositMethod" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "symbol" VARCHAR(20) NOT NULL,
    "network" VARCHAR(100) NOT NULL,
    "walletAddress" TEXT NOT NULL,
    "instructions" TEXT,
    "minimumAmount" DECIMAL(18,2) NOT NULL,
    "maximumAmount" DECIMAL(18,2),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "iconKey" TEXT,
    "qrCodeKey" TEXT,

    CONSTRAINT "DepositMethod_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."EmailVerificationToken" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailVerificationToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."KycVerification" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "nationality" TEXT NOT NULL,
    "residentialAddress" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "documentType" "public"."KycDocumentType" NOT NULL,
    "frontDocumentKey" TEXT NOT NULL,
    "backDocumentKey" TEXT,
    "selfieKey" TEXT NOT NULL,
    "status" "public"."KycStatus" NOT NULL DEFAULT 'PENDING',
    "rejectionReason" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KycVerification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Notification" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" "public"."NotificationType" NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Order" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "subtotal" DECIMAL(18,2) NOT NULL,
    "discount" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "total" DECIMAL(18,2) NOT NULL,
    "paymentMethod" "public"."PaymentMethod" NOT NULL,
    "paymentStatus" "public"."OrderPaymentStatus" NOT NULL DEFAULT 'PENDING',
    "status" "public"."OrderStatus" NOT NULL DEFAULT 'PENDING',
    "walletTransactionId" UUID,
    "walletReversalTransactionId" UUID,
    "cryptoDepositId" UUID,
    "paidAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "deliveryAddressLine1" VARCHAR(255),
    "deliveryAddressLine2" VARCHAR(255),
    "deliveryAlternatePhoneNumber" VARCHAR(20),
    "deliveryCity" VARCHAR(100),
    "deliveryCountry" VARCHAR(100),
    "deliveryFullName" VARCHAR(200),
    "deliveryPhoneNumber" VARCHAR(20),
    "deliveryPostalCode" VARCHAR(20),
    "deliveryState" VARCHAR(100),
    "promoCodeId" TEXT,
    "promoCodeLabel" TEXT,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."OrderItem" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT,
    "quantity" INTEGER NOT NULL,
    "stockQuantity" INTEGER NOT NULL DEFAULT 0,
    "preorderQuantity" INTEGER NOT NULL DEFAULT 0,
    "unitPrice" DECIMAL(18,2) NOT NULL,
    "totalPrice" DECIMAL(18,2) NOT NULL,
    "selectedColor" TEXT,
    "selectedSize" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "variantSizeId" TEXT,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PasswordResetToken" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PlatformSetting" (
    "id" UUID NOT NULL,
    "key" VARCHAR(100) NOT NULL,
    "value" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlatformSetting_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Product" (
    "id" TEXT NOT NULL,
    "averageRating" DECIMAL(3,2) NOT NULL DEFAULT 0,
    "compareAtPrice" DECIMAL(18,2),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "description" TEXT NOT NULL,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "metaDescription" TEXT,
    "metaTitle" TEXT,
    "name" TEXT NOT NULL,
    "price" DECIMAL(18,2) NOT NULL,
    "publishedAt" TIMESTAMP(3),
    "sku" TEXT,
    "slug" TEXT NOT NULL,
    "status" "public"."ProductStatus" NOT NULL DEFAULT 'DRAFT',
    "totalRatings" INTEGER NOT NULL DEFAULT 0,
    "totalSales" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ProductCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "imageKey" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ProductCategoryOnProduct" (
    "productId" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductCategoryOnProduct_pkey" PRIMARY KEY ("productId","categoryId")
);

-- CreateTable
CREATE TABLE "public"."ProductImage" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "imageKey" TEXT NOT NULL,
    "altText" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "ProductImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ProductReview" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "title" TEXT,
    "comment" TEXT NOT NULL,
    "verifiedPurchase" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" UUID,

    CONSTRAINT "ProductReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ProductSpecification" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductSpecification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ProductVariant" (
    "id" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "imageKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "label" TEXT,
    "type" "public"."ProductVariantType" NOT NULL DEFAULT 'DEFAULT',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ProductVariant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ProductVariantImage" (
    "id" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "imageKey" TEXT NOT NULL,
    "altText" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductVariantImage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ProductVariantSize" (
    "id" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "size" TEXT,
    "sku" TEXT,
    "price" DECIMAL(18,2),
    "stock" INTEGER NOT NULL DEFAULT 0,
    "reservedStock" INTEGER NOT NULL DEFAULT 0,
    "incomingStock" INTEGER NOT NULL DEFAULT 0,
    "allowPreorder" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductVariantSize_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PromoCode" (
    "id" TEXT NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "description" VARCHAR(500),
    "discountType" "public"."PromoDiscountType" NOT NULL,
    "discountValue" DECIMAL(18,2) NOT NULL,
    "minimumSubtotal" DECIMAL(18,2),
    "maximumDiscount" DECIMAL(18,2),
    "startsAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "usageLimit" INTEGER,
    "perUserLimit" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PromoCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PromoCodeRedemption" (
    "id" TEXT NOT NULL,
    "promoCodeId" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "discountAmount" DECIMAL(18,2) NOT NULL,
    "status" "public"."PromoRedemptionStatus" NOT NULL DEFAULT 'RESERVED',
    "reservedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "redeemedAt" TIMESTAMP(3),
    "releasedAt" TIMESTAMP(3),

    CONSTRAINT "PromoCodeRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Session" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "userAgent" VARCHAR(512),
    "ipAddress" VARCHAR(45),
    "rememberMe" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastActivityAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."SubscriptionPlan" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "price" DECIMAL(18,2) NOT NULL,
    "commissionRate" DECIMAL(5,2) NOT NULL,
    "maxPublishedProducts" INTEGER NOT NULL,
    "badgeName" TEXT NOT NULL,
    "badgeColor" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "durationInDays" INTEGER NOT NULL,
    "priorityLevel" INTEGER NOT NULL,

    CONSTRAINT "SubscriptionPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."User" (
    "id" UUID NOT NULL,
    "firstName" VARCHAR(100) NOT NULL,
    "lastName" VARCHAR(100) NOT NULL,
    "email" VARCHAR(320) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "role" "public"."UserRole" NOT NULL DEFAULT 'USER',
    "status" "public"."UserStatus" NOT NULL DEFAULT 'ACTIVE',
    "heardFrom" VARCHAR(100),
    "acceptedTermsAt" TIMESTAMP(3) NOT NULL,
    "emailVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "balance" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "country" VARCHAR(100) NOT NULL,
    "phoneNumber" VARCHAR(20) NOT NULL,
    "avatarKey" TEXT,
    "secondaryPhoneNumber" VARCHAR(20),
    "deletedAt" TIMESTAMP(3),
    "profit" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "kycVerified" BOOLEAN NOT NULL DEFAULT false,
    "totalDeposit" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "affiliateBalance" DECIMAL(18,2) NOT NULL DEFAULT 0,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."UserSubscription" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "planId" TEXT NOT NULL,
    "amountPaid" DECIMAL(18,2) NOT NULL,
    "commissionRate" DECIMAL(5,2) NOT NULL,
    "maxPublishedProducts" INTEGER NOT NULL,
    "priority" INTEGER NOT NULL,
    "badgeName" TEXT NOT NULL,
    "status" "public"."SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "startsAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "badgeHex" TEXT NOT NULL,

    CONSTRAINT "UserSubscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Wallet" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "availableBalance" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "lockedBalance" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Wallet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."WalletTransaction" (
    "id" UUID NOT NULL,
    "walletId" UUID NOT NULL,
    "depositId" UUID,
    "type" "public"."WalletTransactionType" NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "balanceBefore" DECIMAL(18,2) NOT NULL,
    "balanceAfter" DECIMAL(18,2) NOT NULL,
    "description" VARCHAR(500),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" UUID NOT NULL,
    "adminId" UUID,
    "withdrawalId" UUID,

    CONSTRAINT "WalletTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Wishlist" (
    "id" TEXT NOT NULL,
    "userId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Wishlist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."WishlistItem" (
    "id" TEXT NOT NULL,
    "wishlistId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" UUID,
    "variantSizeId" TEXT,

    CONSTRAINT "WishlistItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Withdrawal" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "withdrawalMethodId" UUID NOT NULL,
    "amount" DECIMAL(18,2) NOT NULL,
    "fee" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "destinationAddress" TEXT,
    "reference" VARCHAR(100) NOT NULL,
    "status" "public"."WithdrawalStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "accountHolderName" VARCHAR(150),
    "accountNumber" VARCHAR(100),
    "adminNote" TEXT,
    "bankAddress" TEXT,
    "bankName" VARCHAR(150),
    "country" VARCHAR(100),
    "currency" VARCHAR(20),
    "iban" VARCHAR(100),
    "ifsc" VARCHAR(50),
    "processedAt" TIMESTAMP(3),
    "processedById" UUID,
    "receiveAmount" DECIMAL(18,2) NOT NULL,
    "routingNumber" VARCHAR(100),
    "sortCode" VARCHAR(50),
    "swiftBic" VARCHAR(50),
    "balanceType" "public"."WithdrawalBalanceType" NOT NULL DEFAULT 'WALLET',

    CONSTRAINT "Withdrawal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."WithdrawalMethod" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "symbol" VARCHAR(20),
    "network" VARCHAR(100),
    "minimumAmount" DECIMAL(18,2) NOT NULL,
    "maximumAmount" DECIMAL(18,2),
    "processingFee" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "processingFeeType" "public"."ProcessingFeeType" NOT NULL DEFAULT 'FIXED',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "iconKey" TEXT,
    "deletedAt" TIMESTAMP(3),
    "placeholder" TEXT NOT NULL,
    "type" "public"."WithdrawalMethodType" NOT NULL,

    CONSTRAINT "WithdrawalMethod_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ActivityLog_action_idx" ON "public"."ActivityLog"("action" ASC);

-- CreateIndex
CREATE INDEX "ActivityLog_adminId_idx" ON "public"."ActivityLog"("adminId" ASC);

-- CreateIndex
CREATE INDEX "ActivityLog_createdAt_idx" ON "public"."ActivityLog"("createdAt" ASC);

-- CreateIndex
CREATE INDEX "Address_userId_idx" ON "public"."Address"("userId" ASC);

-- CreateIndex
CREATE INDEX "Address_userId_isPrimary_idx" ON "public"."Address"("userId" ASC, "isPrimary" ASC);

-- CreateIndex
CREATE INDEX "AffiliateInterest_affiliateListingId_idx" ON "public"."AffiliateInterest"("affiliateListingId" ASC);

-- CreateIndex
CREATE INDEX "AffiliateInterest_createdAt_idx" ON "public"."AffiliateInterest"("createdAt" ASC);

-- CreateIndex
CREATE INDEX "AffiliateInterest_status_idx" ON "public"."AffiliateInterest"("status" ASC);

-- CreateIndex
CREATE INDEX "AffiliateInterest_testBuyerId_idx" ON "public"."AffiliateInterest"("testBuyerId" ASC);

-- CreateIndex
CREATE INDEX "AffiliateListing_productId_idx" ON "public"."AffiliateListing"("productId" ASC);

-- CreateIndex
CREATE INDEX "AffiliateListing_status_idx" ON "public"."AffiliateListing"("status" ASC);

-- CreateIndex
CREATE INDEX "AffiliateListing_subscriptionId_idx" ON "public"."AffiliateListing"("subscriptionId" ASC);

-- CreateIndex
CREATE INDEX "AffiliateListing_userId_idx" ON "public"."AffiliateListing"("userId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "AffiliateListing_userId_productId_key" ON "public"."AffiliateListing"("userId" ASC, "productId" ASC);

-- CreateIndex
CREATE INDEX "AffiliateNegotiationMessage_interestId_createdAt_idx" ON "public"."AffiliateNegotiationMessage"("interestId" ASC, "createdAt" ASC);

-- CreateIndex
CREATE INDEX "AffiliateNegotiationMessage_senderUserId_idx" ON "public"."AffiliateNegotiationMessage"("senderUserId" ASC);

-- CreateIndex
CREATE INDEX "AffiliateTestBuyer_name_idx" ON "public"."AffiliateTestBuyer"("name" ASC);

-- CreateIndex
CREATE INDEX "AffiliateTransaction_createdAt_idx" ON "public"."AffiliateTransaction"("createdAt" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "AffiliateTransaction_interestId_key" ON "public"."AffiliateTransaction"("interestId" ASC);

-- CreateIndex
CREATE INDEX "AffiliateTransaction_status_idx" ON "public"."AffiliateTransaction"("status" ASC);

-- CreateIndex
CREATE INDEX "AuthRequestLog_type_identifierHash_createdAt_idx" ON "public"."AuthRequestLog"("type" ASC, "identifierHash" ASC, "createdAt" ASC);

-- CreateIndex
CREATE INDEX "AuthRequestLog_userId_type_createdAt_idx" ON "public"."AuthRequestLog"("userId" ASC, "type" ASC, "createdAt" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Cart_userId_key" ON "public"."Cart"("userId" ASC);

-- CreateIndex
CREATE INDEX "CartItem_cartId_idx" ON "public"."CartItem"("cartId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "CartItem_cartId_productId_variantSizeId_status_key" ON "public"."CartItem"("cartId" ASC, "productId" ASC, "variantSizeId" ASC, "status" ASC);

-- CreateIndex
CREATE INDEX "CartItem_productId_idx" ON "public"."CartItem"("productId" ASC);

-- CreateIndex
CREATE INDEX "CartItem_status_idx" ON "public"."CartItem"("status" ASC);

-- CreateIndex
CREATE INDEX "CartItem_variantSizeId_idx" ON "public"."CartItem"("variantSizeId" ASC);

-- CreateIndex
CREATE INDEX "Deposit_depositMethodId_idx" ON "public"."Deposit"("depositMethodId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Deposit_reference_key" ON "public"."Deposit"("reference" ASC);

-- CreateIndex
CREATE INDEX "Deposit_reviewedById_idx" ON "public"."Deposit"("reviewedById" ASC);

-- CreateIndex
CREATE INDEX "Deposit_status_idx" ON "public"."Deposit"("status" ASC);

-- CreateIndex
CREATE INDEX "Deposit_userId_idx" ON "public"."Deposit"("userId" ASC);

-- CreateIndex
CREATE INDEX "DepositMethod_displayOrder_idx" ON "public"."DepositMethod"("displayOrder" ASC);

-- CreateIndex
CREATE INDEX "DepositMethod_isActive_idx" ON "public"."DepositMethod"("isActive" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "DepositMethod_symbol_network_key" ON "public"."DepositMethod"("symbol" ASC, "network" ASC);

-- CreateIndex
CREATE INDEX "EmailVerificationToken_expiresAt_idx" ON "public"."EmailVerificationToken"("expiresAt" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "EmailVerificationToken_tokenHash_key" ON "public"."EmailVerificationToken"("tokenHash" ASC);

-- CreateIndex
CREATE INDEX "EmailVerificationToken_usedAt_idx" ON "public"."EmailVerificationToken"("usedAt" ASC);

-- CreateIndex
CREATE INDEX "EmailVerificationToken_userId_idx" ON "public"."EmailVerificationToken"("userId" ASC);

-- CreateIndex
CREATE INDEX "KycVerification_createdAt_idx" ON "public"."KycVerification"("createdAt" ASC);

-- CreateIndex
CREATE INDEX "KycVerification_status_idx" ON "public"."KycVerification"("status" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "KycVerification_userId_key" ON "public"."KycVerification"("userId" ASC);

-- CreateIndex
CREATE INDEX "Notification_isRead_idx" ON "public"."Notification"("isRead" ASC);

-- CreateIndex
CREATE INDEX "Notification_userId_idx" ON "public"."Notification"("userId" ASC);

-- CreateIndex
CREATE INDEX "Order_createdAt_idx" ON "public"."Order"("createdAt" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Order_cryptoDepositId_key" ON "public"."Order"("cryptoDepositId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "public"."Order"("orderNumber" ASC);

-- CreateIndex
CREATE INDEX "Order_paymentStatus_idx" ON "public"."Order"("paymentStatus" ASC);

-- CreateIndex
CREATE INDEX "Order_promoCodeId_idx" ON "public"."Order"("promoCodeId" ASC);

-- CreateIndex
CREATE INDEX "Order_status_idx" ON "public"."Order"("status" ASC);

-- CreateIndex
CREATE INDEX "Order_userId_idx" ON "public"."Order"("userId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Order_walletReversalTransactionId_key" ON "public"."Order"("walletReversalTransactionId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Order_walletTransactionId_key" ON "public"."Order"("walletTransactionId" ASC);

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx" ON "public"."OrderItem"("orderId" ASC);

-- CreateIndex
CREATE INDEX "OrderItem_productId_idx" ON "public"."OrderItem"("productId" ASC);

-- CreateIndex
CREATE INDEX "OrderItem_variantSizeId_idx" ON "public"."OrderItem"("variantSizeId" ASC);

-- CreateIndex
CREATE INDEX "PasswordResetToken_expiresAt_idx" ON "public"."PasswordResetToken"("expiresAt" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "public"."PasswordResetToken"("tokenHash" ASC);

-- CreateIndex
CREATE INDEX "PasswordResetToken_usedAt_idx" ON "public"."PasswordResetToken"("usedAt" ASC);

-- CreateIndex
CREATE INDEX "PasswordResetToken_userId_idx" ON "public"."PasswordResetToken"("userId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "PlatformSetting_key_key" ON "public"."PlatformSetting"("key" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Product_sku_key" ON "public"."Product"("sku" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "public"."Product"("slug" ASC);

-- CreateIndex
CREATE INDEX "ProductCategory_isActive_idx" ON "public"."ProductCategory"("isActive" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "ProductCategory_slug_key" ON "public"."ProductCategory"("slug" ASC);

-- CreateIndex
CREATE INDEX "ProductCategory_sortOrder_idx" ON "public"."ProductCategory"("sortOrder" ASC);

-- CreateIndex
CREATE INDEX "ProductCategoryOnProduct_categoryId_idx" ON "public"."ProductCategoryOnProduct"("categoryId" ASC);

-- CreateIndex
CREATE INDEX "ProductCategoryOnProduct_categoryId_isPrimary_idx" ON "public"."ProductCategoryOnProduct"("categoryId" ASC, "isPrimary" ASC);

-- CreateIndex
CREATE INDEX "ProductCategoryOnProduct_productId_idx" ON "public"."ProductCategoryOnProduct"("productId" ASC);

-- CreateIndex
CREATE INDEX "ProductImage_productId_idx" ON "public"."ProductImage"("productId" ASC);

-- CreateIndex
CREATE INDEX "ProductImage_sortOrder_idx" ON "public"."ProductImage"("sortOrder" ASC);

-- CreateIndex
CREATE INDEX "ProductReview_productId_idx" ON "public"."ProductReview"("productId" ASC);

-- CreateIndex
CREATE INDEX "ProductReview_rating_idx" ON "public"."ProductReview"("rating" ASC);

-- CreateIndex
CREATE INDEX "ProductReview_sortOrder_idx" ON "public"."ProductReview"("sortOrder" ASC);

-- CreateIndex
CREATE INDEX "ProductSpecification_productId_idx" ON "public"."ProductSpecification"("productId" ASC);

-- CreateIndex
CREATE INDEX "ProductSpecification_sortOrder_idx" ON "public"."ProductSpecification"("sortOrder" ASC);

-- CreateIndex
CREATE INDEX "ProductVariant_productId_idx" ON "public"."ProductVariant"("productId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariant_productId_label_key" ON "public"."ProductVariant"("productId" ASC, "label" ASC);

-- CreateIndex
CREATE INDEX "ProductVariantImage_sortOrder_idx" ON "public"."ProductVariantImage"("sortOrder" ASC);

-- CreateIndex
CREATE INDEX "ProductVariantImage_variantId_idx" ON "public"."ProductVariantImage"("variantId" ASC);

-- CreateIndex
CREATE INDEX "ProductVariantSize_variantId_idx" ON "public"."ProductVariantSize"("variantId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "ProductVariantSize_variantId_size_key" ON "public"."ProductVariantSize"("variantId" ASC, "size" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "PromoCode_code_key" ON "public"."PromoCode"("code" ASC);

-- CreateIndex
CREATE INDEX "PromoCode_createdAt_idx" ON "public"."PromoCode"("createdAt" ASC);

-- CreateIndex
CREATE INDEX "PromoCode_isActive_startsAt_expiresAt_idx" ON "public"."PromoCode"("isActive" ASC, "startsAt" ASC, "expiresAt" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "PromoCodeRedemption_orderId_key" ON "public"."PromoCodeRedemption"("orderId" ASC);

-- CreateIndex
CREATE INDEX "PromoCodeRedemption_promoCodeId_status_idx" ON "public"."PromoCodeRedemption"("promoCodeId" ASC, "status" ASC);

-- CreateIndex
CREATE INDEX "PromoCodeRedemption_promoCodeId_userId_status_idx" ON "public"."PromoCodeRedemption"("promoCodeId" ASC, "userId" ASC, "status" ASC);

-- CreateIndex
CREATE INDEX "PromoCodeRedemption_userId_status_idx" ON "public"."PromoCodeRedemption"("userId" ASC, "status" ASC);

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "public"."Session"("expiresAt" ASC);

-- CreateIndex
CREATE INDEX "Session_revokedAt_idx" ON "public"."Session"("revokedAt" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "public"."Session"("tokenHash" ASC);

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "public"."Session"("userId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "SubscriptionPlan_slug_key" ON "public"."SubscriptionPlan"("slug" ASC);

-- CreateIndex
CREATE INDEX "User_country_idx" ON "public"."User"("country" ASC);

-- CreateIndex
CREATE INDEX "User_createdAt_idx" ON "public"."User"("createdAt" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email" ASC);

-- CreateIndex
CREATE INDEX "User_phoneNumber_idx" ON "public"."User"("phoneNumber" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "User_phoneNumber_key" ON "public"."User"("phoneNumber" ASC);

-- CreateIndex
CREATE INDEX "User_secondaryPhoneNumber_idx" ON "public"."User"("secondaryPhoneNumber" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "User_secondaryPhoneNumber_key" ON "public"."User"("secondaryPhoneNumber" ASC);

-- CreateIndex
CREATE INDEX "User_status_idx" ON "public"."User"("status" ASC);

-- CreateIndex
CREATE INDEX "UserSubscription_expiresAt_idx" ON "public"."UserSubscription"("expiresAt" ASC);

-- CreateIndex
CREATE INDEX "UserSubscription_planId_idx" ON "public"."UserSubscription"("planId" ASC);

-- CreateIndex
CREATE INDEX "UserSubscription_status_idx" ON "public"."UserSubscription"("status" ASC);

-- CreateIndex
CREATE INDEX "UserSubscription_userId_idx" ON "public"."UserSubscription"("userId" ASC);

-- CreateIndex
CREATE INDEX "UserSubscription_userId_status_idx" ON "public"."UserSubscription"("userId" ASC, "status" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Wallet_userId_key" ON "public"."Wallet"("userId" ASC);

-- CreateIndex
CREATE INDEX "WalletTransaction_adminId_idx" ON "public"."WalletTransaction"("adminId" ASC);

-- CreateIndex
CREATE INDEX "WalletTransaction_createdAt_idx" ON "public"."WalletTransaction"("createdAt" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "WalletTransaction_depositId_key" ON "public"."WalletTransaction"("depositId" ASC);

-- CreateIndex
CREATE INDEX "WalletTransaction_type_idx" ON "public"."WalletTransaction"("type" ASC);

-- CreateIndex
CREATE INDEX "WalletTransaction_userId_idx" ON "public"."WalletTransaction"("userId" ASC);

-- CreateIndex
CREATE INDEX "WalletTransaction_walletId_idx" ON "public"."WalletTransaction"("walletId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "WalletTransaction_withdrawalId_key" ON "public"."WalletTransaction"("withdrawalId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Wishlist_userId_key" ON "public"."Wishlist"("userId" ASC);

-- CreateIndex
CREATE INDEX "WishlistItem_productId_idx" ON "public"."WishlistItem"("productId" ASC);

-- CreateIndex
CREATE INDEX "WishlistItem_variantSizeId_idx" ON "public"."WishlistItem"("variantSizeId" ASC);

-- CreateIndex
CREATE INDEX "WishlistItem_wishlistId_idx" ON "public"."WishlistItem"("wishlistId" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "WishlistItem_wishlistId_productId_variantSizeId_key" ON "public"."WishlistItem"("wishlistId" ASC, "productId" ASC, "variantSizeId" ASC);

-- CreateIndex
CREATE INDEX "Withdrawal_createdAt_idx" ON "public"."Withdrawal"("createdAt" ASC);

-- CreateIndex
CREATE INDEX "Withdrawal_processedById_idx" ON "public"."Withdrawal"("processedById" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "Withdrawal_reference_key" ON "public"."Withdrawal"("reference" ASC);

-- CreateIndex
CREATE INDEX "Withdrawal_status_idx" ON "public"."Withdrawal"("status" ASC);

-- CreateIndex
CREATE INDEX "Withdrawal_userId_idx" ON "public"."Withdrawal"("userId" ASC);

-- CreateIndex
CREATE INDEX "Withdrawal_withdrawalMethodId_idx" ON "public"."Withdrawal"("withdrawalMethodId" ASC);

-- CreateIndex
CREATE INDEX "WithdrawalMethod_displayOrder_idx" ON "public"."WithdrawalMethod"("displayOrder" ASC);

-- CreateIndex
CREATE INDEX "WithdrawalMethod_isActive_idx" ON "public"."WithdrawalMethod"("isActive" ASC);

-- CreateIndex
CREATE UNIQUE INDEX "WithdrawalMethod_symbol_network_key" ON "public"."WithdrawalMethod"("symbol" ASC, "network" ASC);

-- CreateIndex
CREATE INDEX "WithdrawalMethod_type_idx" ON "public"."WithdrawalMethod"("type" ASC);

-- AddForeignKey
ALTER TABLE "public"."ActivityLog" ADD CONSTRAINT "ActivityLog_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Address" ADD CONSTRAINT "Address_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AffiliateInterest" ADD CONSTRAINT "AffiliateInterest_affiliateListingId_fkey" FOREIGN KEY ("affiliateListingId") REFERENCES "public"."AffiliateListing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AffiliateInterest" ADD CONSTRAINT "AffiliateInterest_testBuyerId_fkey" FOREIGN KEY ("testBuyerId") REFERENCES "public"."AffiliateTestBuyer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AffiliateListing" ADD CONSTRAINT "AffiliateListing_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AffiliateListing" ADD CONSTRAINT "AffiliateListing_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "public"."UserSubscription"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AffiliateListing" ADD CONSTRAINT "AffiliateListing_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AffiliateNegotiationMessage" ADD CONSTRAINT "AffiliateNegotiationMessage_interestId_fkey" FOREIGN KEY ("interestId") REFERENCES "public"."AffiliateInterest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AffiliateNegotiationMessage" ADD CONSTRAINT "AffiliateNegotiationMessage_senderUserId_fkey" FOREIGN KEY ("senderUserId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AffiliateTransaction" ADD CONSTRAINT "AffiliateTransaction_interestId_fkey" FOREIGN KEY ("interestId") REFERENCES "public"."AffiliateInterest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."AuthRequestLog" ADD CONSTRAINT "AuthRequestLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Cart" ADD CONSTRAINT "Cart_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CartItem" ADD CONSTRAINT "CartItem_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "public"."Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CartItem" ADD CONSTRAINT "CartItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CartItem" ADD CONSTRAINT "CartItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CartItem" ADD CONSTRAINT "CartItem_variantSizeId_fkey" FOREIGN KEY ("variantSizeId") REFERENCES "public"."ProductVariantSize"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Deposit" ADD CONSTRAINT "Deposit_depositMethodId_fkey" FOREIGN KEY ("depositMethodId") REFERENCES "public"."DepositMethod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Deposit" ADD CONSTRAINT "Deposit_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Deposit" ADD CONSTRAINT "Deposit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."EmailVerificationToken" ADD CONSTRAINT "EmailVerificationToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."KycVerification" ADD CONSTRAINT "KycVerification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Order" ADD CONSTRAINT "Order_cryptoDepositId_fkey" FOREIGN KEY ("cryptoDepositId") REFERENCES "public"."Deposit"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Order" ADD CONSTRAINT "Order_promoCodeId_fkey" FOREIGN KEY ("promoCodeId") REFERENCES "public"."PromoCode"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Order" ADD CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Order" ADD CONSTRAINT "Order_walletReversalTransactionId_fkey" FOREIGN KEY ("walletReversalTransactionId") REFERENCES "public"."WalletTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Order" ADD CONSTRAINT "Order_walletTransactionId_fkey" FOREIGN KEY ("walletTransactionId") REFERENCES "public"."WalletTransaction"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "public"."Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."OrderItem" ADD CONSTRAINT "OrderItem_variantSizeId_fkey" FOREIGN KEY ("variantSizeId") REFERENCES "public"."ProductVariantSize"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProductCategoryOnProduct" ADD CONSTRAINT "ProductCategoryOnProduct_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "public"."ProductCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProductCategoryOnProduct" ADD CONSTRAINT "ProductCategoryOnProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProductImage" ADD CONSTRAINT "ProductImage_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProductReview" ADD CONSTRAINT "ProductReview_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProductReview" ADD CONSTRAINT "ProductReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProductSpecification" ADD CONSTRAINT "ProductSpecification_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProductVariant" ADD CONSTRAINT "ProductVariant_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProductVariantImage" ADD CONSTRAINT "ProductVariantImage_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "public"."ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ProductVariantSize" ADD CONSTRAINT "ProductVariantSize_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "public"."ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PromoCodeRedemption" ADD CONSTRAINT "PromoCodeRedemption_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "public"."Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PromoCodeRedemption" ADD CONSTRAINT "PromoCodeRedemption_promoCodeId_fkey" FOREIGN KEY ("promoCodeId") REFERENCES "public"."PromoCode"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserSubscription" ADD CONSTRAINT "UserSubscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES "public"."SubscriptionPlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."UserSubscription" ADD CONSTRAINT "UserSubscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Wallet" ADD CONSTRAINT "Wallet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."WalletTransaction" ADD CONSTRAINT "WalletTransaction_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "public"."User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."WalletTransaction" ADD CONSTRAINT "WalletTransaction_depositId_fkey" FOREIGN KEY ("depositId") REFERENCES "public"."Deposit"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."WalletTransaction" ADD CONSTRAINT "WalletTransaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."WalletTransaction" ADD CONSTRAINT "WalletTransaction_walletId_fkey" FOREIGN KEY ("walletId") REFERENCES "public"."Wallet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."WalletTransaction" ADD CONSTRAINT "WalletTransaction_withdrawalId_fkey" FOREIGN KEY ("withdrawalId") REFERENCES "public"."Withdrawal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Wishlist" ADD CONSTRAINT "Wishlist_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."WishlistItem" ADD CONSTRAINT "WishlistItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "public"."Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."WishlistItem" ADD CONSTRAINT "WishlistItem_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."WishlistItem" ADD CONSTRAINT "WishlistItem_variantSizeId_fkey" FOREIGN KEY ("variantSizeId") REFERENCES "public"."ProductVariantSize"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."WishlistItem" ADD CONSTRAINT "WishlistItem_wishlistId_fkey" FOREIGN KEY ("wishlistId") REFERENCES "public"."Wishlist"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Withdrawal" ADD CONSTRAINT "Withdrawal_processedById_fkey" FOREIGN KEY ("processedById") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Withdrawal" ADD CONSTRAINT "Withdrawal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Withdrawal" ADD CONSTRAINT "Withdrawal_withdrawalMethodId_fkey" FOREIGN KEY ("withdrawalMethodId") REFERENCES "public"."WithdrawalMethod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

