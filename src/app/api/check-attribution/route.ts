// =============================================================================
// Check Attribution API Endpoint
// =============================================================================
//
// Proxies requests to the 8021 verification service.
// Supports both POST (JSON body) and GET (query params).
//

import { NextRequest, NextResponse } from "next/server";

// -----------------------------------------------------------------------------
// Configuration
// -----------------------------------------------------------------------------

const VERIFY_API_URL =
  process.env.ATTRIBUTION_VERIFY_URL || "https://builder-code-checker.vercel.app/api/v1/verify";

// -----------------------------------------------------------------------------
// Types (matching the external API response schema)
// -----------------------------------------------------------------------------

interface VerifyRequest {
  hash: string;
  isUserOperation?: boolean;
}

interface CodeRegistry {
  address: string;
  chainId: number;
}

interface AttributionData {
  hash: string;
  isUserOperation: boolean;
  schemaId: number; // 0 = canonical, 1 = custom registry
  codes: string[]; // e.g., ["baseapp", "morpho"]
  codeRegistry?: CodeRegistry; // Only for schemaId: 1
  suffix: string; // e.g., "80218021802180218021802180218021"
  inputData: string; // Full calldata
}

interface VerifyResponse {
  success: boolean; // Request was successful
  attributed: boolean; // Transaction has valid 8021 attribution
  data?: AttributionData;
  error?: string; // Error message if success is false
}

// -----------------------------------------------------------------------------
// CORS Headers
// -----------------------------------------------------------------------------

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

// -----------------------------------------------------------------------------
// OPTIONS Handler (CORS preflight)
// -----------------------------------------------------------------------------

export async function OPTIONS(): Promise<NextResponse> {
  return NextResponse.json({}, { headers: corsHeaders });
}

// -----------------------------------------------------------------------------
// POST Handler
// -----------------------------------------------------------------------------

export async function POST(
  request: NextRequest
): Promise<NextResponse<VerifyResponse>> {
  try {
    const body: VerifyRequest = await request.json();

    return await verifyAttribution(body);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";

    return NextResponse.json(
      {
        success: false,
        attributed: false,
        error: `Failed to parse request: ${errorMessage}`,
      },
      { status: 400, headers: corsHeaders }
    );
  }
}

// -----------------------------------------------------------------------------
// GET Handler
// -----------------------------------------------------------------------------

export async function GET(
  request: NextRequest
): Promise<NextResponse<VerifyResponse>> {
  const { searchParams } = new URL(request.url);

  const hash = searchParams.get("hash");
  const isUserOperationParam = searchParams.get("isUserOperation");

  if (!hash) {
    return NextResponse.json(
      {
        success: false,
        attributed: false,
        error: "hash query parameter is required",
      },
      { status: 400, headers: corsHeaders }
    );
  }

  const isUserOperation = isUserOperationParam === "true";

  return await verifyAttribution({ hash, isUserOperation });
}

// -----------------------------------------------------------------------------
// Verify Attribution (shared logic)
// -----------------------------------------------------------------------------

async function verifyAttribution(
  params: VerifyRequest
): Promise<NextResponse<VerifyResponse>> {
  const { hash, isUserOperation = false } = params;

  // Validate hash format
  if (!hash || !hash.startsWith("0x")) {
    return NextResponse.json(
      {
        success: false,
        attributed: false,
        error: "Invalid hash format. Must be a hex string starting with 0x",
      },
      { status: 400, headers: corsHeaders }
    );
  }

  try {
    // Call the external verification API
    const response = await fetch(VERIFY_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        hash,
        isUserOperation,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        {
          success: false,
          attributed: false,
          error: `Verification API error: ${response.status} - ${errorText}`,
        },
        { status: response.status, headers: corsHeaders }
      );
    }

    const data: VerifyResponse = await response.json();

    return NextResponse.json(data, { headers: corsHeaders });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error occurred";

    return NextResponse.json(
      {
        success: false,
        attributed: false,
        error: `Failed to verify attribution: ${errorMessage}`,
      },
      { status: 500, headers: corsHeaders }
    );
  }
}
