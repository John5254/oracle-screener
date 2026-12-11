
import { describe, expect, it } from "vitest";
import { calculateOCS, type OCSInput } from "./ocs";

const validInput: OCSInput = {
  professional: {
    score: 80,
    approved: true,
    evidenceSufficient: true,
  },
  community: {
    score: 60,
    validRatings: 10,
    minimumRatings: 5,
    evidenceSufficient: true,
  },
};

describe("ORACLE Credibility Score Engine", () => {
  it("calculates the correct 75/25 weighted score", () => {
    const result = calculateOCS(validInput);

    expect(result.status).toBe("PUBLISHED");
    expect(result.score).toBe(75);
    expect(result.breakdown.professionalContribution).toBe(60);
    expect(result.breakdown.communityContribution).toBe(15);
  });

  it("supports a perfect score of 100", () => {
    const result = calculateOCS({
      ...validInput,
      professional: {
        ...validInput.professional,
        score: 100,
      },
      community: {
        ...validInput.community,
        score: 100,
      },
    });

    expect(result.score).toBe(100);
  });

  it("supports a score of zero", () => {
    const result = calculateOCS({
      ...validInput,
      professional: {
        ...validInput.professional,
        score: 0,
      },
      community: {
        ...validInput.community,
        score: 0,
      },
    });

    expect(result.status).toBe("PUBLISHED");
    expect(result.score).toBe(0);
  });

  it("does not publish without a professional score", () => {
    const result = calculateOCS({
      ...validInput,
      professional: {
        ...validInput.professional,
        score: null,
      },
    });

    expect(result.status).toBe("UNRATED");
    expect(result.score).toBeNull();
  });

  it("does not publish without a community score", () => {
    const result = calculateOCS({
      ...validInput,
      community: {
        ...validInput.community,
        score: null,
      },
    });

    expect(result.status).toBe("UNRATED");
    expect(result.score).toBeNull();
  });

  it("requires professional approval", () => {
    const result = calculateOCS({
      ...validInput,
      professional: {
        ...validInput.professional,
        approved: false,
      },
    });

    expect(result.status).toBe("UNRATED");
    expect(result.score).toBeNull();
  });

  it("requires sufficient professional evidence", () => {
    const result = calculateOCS({
      ...validInput,
      professional: {
        ...validInput.professional,
        evidenceSufficient: false,
      },
    });

    expect(result.status).toBe("UNRATED");
  });

  it("requires the minimum number of community ratings", () => {
    const result = calculateOCS({
      ...validInput,
      community: {
        ...validInput.community,
        validRatings: 3,
        minimumRatings: 5,
      },
    });

    expect(result.status).toBe("UNRATED");
    expect(result.score).toBeNull();
  });

  it("rejects scores above 100", () => {
    const result = calculateOCS({
      ...validInput,
      professional: {
        ...validInput.professional,
        score: 120,
      },
    });

    expect(result.status).toBe("INVALID");
  });

  it("rejects negative scores", () => {
    const result = calculateOCS({
      ...validInput,
      community: {
        ...validInput.community,
        score: -10,
      },
    });

    expect(result.status).toBe("INVALID");
  });

  it("rejects insufficient community evidence", () => {
    const result = calculateOCS({
      ...validInput,
      community: {
        ...validInput.community,
        evidenceSufficient: false,
      },
    });

    expect(result.status).toBe("UNRATED");
  });

  it("rejects invalid community rating requirements", () => {
    const result = calculateOCS({
      ...validInput,
      community: {
        ...validInput.community,
        minimumRatings: 0,
      },
    });

    expect(result.status).toBe("INVALID");
  });
});
         
