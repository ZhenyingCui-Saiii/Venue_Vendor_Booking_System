import { apiRequest } from "./api-base";

// Define range for venue utilization
export type VendorReportRange = "week" | "month" | "all";

// Define applicant confirmed booking count response type
export type VendorReportApplicantCount = {
  hirerId: number;
  name: string;
  confirmedCount: number;
};

// Define unsuccessful applicant response type
export type VendorReportUnsuccessfulApplicant = {
  hirerId: number;
  name: string;
  declinedCount: number;
};

// Define vendor booking summary response
export type VendorReportSummaryResponse = {
  mostChosenApplicants: VendorReportApplicantCount[];
  leastChosenApplicants: VendorReportApplicantCount[];
  unsuccessfulApplicants: VendorReportUnsuccessfulApplicant[];
  totals: {
    applications: number;
    confirmed: number;
    declined: number;
    pending: number;
    cancelled: number;
  };
};

// Define hirer tally
export type HirerTally = {
  hirerId: number;
  name: string;
  applicationCount: number;
  confirmedCount: number;
  declinedCount: number;
  cancelledCount: number;
  pendingCount: number;
};

// Define hirer tallies response
export type VenueHirerTalliesResponse = {
  venueId: number;
  venueName: string;
  hirers: HirerTally[];
}[];

// Define response type for combined hirer tallies
export type CombinedHirerTalliesResponse = HirerTally[];

export type HirerActivityResponse = {
  mostActive: HirerTally[];
  leastActive: HirerTally[];
  hirers: HirerTally[];
};

// Define response type for venue utilization
export type VenueUtilizationResponse = {
  venueId: number;
  venueName: string;
  utilization: {
    period: string;
    confirmedBookingCount: number;
    bookedHours: number;
  }[];
}[];

// Define vendor report api
export const vendorReportApi = {
  // Summary of vendor bookings
  summary() {
    return apiRequest<VendorReportSummaryResponse>("/vendor-reports/summary", {
      auth: true,
    });
  },

  // Hirer tallies grouped by venue
  venueHirerTallies() {
    return apiRequest<VenueHirerTalliesResponse>(
      "/vendor-reports/venue-hirer-tallies",
      {
        auth: true,
      },
    );
  },

  // Hirer tallies across all of vendor's venues
  combinedHirerTallies() {
    return apiRequest<CombinedHirerTalliesResponse>(
      "/vendor-reports/combined-hirer-tallies",
      {
        auth: true,
      },
    );
  },

  // Hirer activity across all bookings of vendor's venues
  hirerActivity() {
    return apiRequest<HirerActivityResponse>("/vendor-reports/hirer-activity", {
      auth: true,
    });
  },

  // Utilization of vendor's venues over given range of time
  utilization(range: VendorReportRange) {
    return apiRequest<VenueUtilizationResponse>(
      `/vendor-reports/utilization?range=${range}`,
      {
        auth: true,
      },
    );
  },
};
