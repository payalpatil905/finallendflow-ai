const escapePdfText = (value = '') =>
  String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const getApprovalConfidence = (loan) => {
  if (typeof loan.approvalProbability === 'number') {
    return clamp(Math.round(loan.approvalProbability), 0, 100);
  }

  if (typeof loan.riskScore === 'number') {
    return clamp(Math.round(loan.riskScore), 0, 100);
  }

  return 0;
};

const getDtiRatio = (loan) => {
  if (!loan?.monthlyIncome) return 0;
  return loan.existingDebt / loan.monthlyIncome;
};

const getDecisionLabel = (loan) => {
  const status = (loan?.status || '').toLowerCase();
  if (status === 'approved') return 'APPROVED';
  if (status === 'rejected') return 'REJECTED';
  if (status === 'under_review') return 'UNDER REVIEW';

  const aiDecision =
    typeof loan?.aiDecision === 'string'
      ? loan.aiDecision
      : loan?.aiDecision?.status || loan?.aiDecision?.decision;

  if (aiDecision === 'approved' || aiDecision === 'likely_approved') return 'APPROVED';
  if (aiDecision === 'rejected' || aiDecision === 'likely_rejected') return 'REJECTED';
  return 'PENDING';
};

const buildDecisionPath = (loan) => {
  const annualIncome = Number(loan?.monthlyIncome || 0) * 12;
  const dti = getDtiRatio(loan);
  const creditScore =
    typeof loan?.creditScore === 'number'
      ? loan.creditScore
      : typeof loan?.riskScore === 'number'
        ? Math.round(loan.riskScore * 7 + 250)
        : null;

  return [
    {
      rule: 'Annual Income > 50000',
      result: annualIncome > 50000 ? 'YES' : 'NO',
    },
    {
      rule: 'DTI < 0.40',
      result: dti < 0.4 ? 'YES' : 'NO',
    },
    {
      rule: 'Credit Score > 700',
      result: creditScore !== null && creditScore > 700 ? 'YES' : 'NO',
    },
  ];
};

const buildRecommendations = (loan) => {
  const recommendations = [];
  const dti = getDtiRatio(loan);
  const creditScore = Number(loan?.creditScore || 0);
  const annualIncome = Number(loan?.monthlyIncome || 0) * 12;

  if (creditScore && creditScore < 700) recommendations.push('Improve credit score');
  if (dti >= 0.4) recommendations.push('Reduce debt');
  if (annualIncome < 50000) recommendations.push('Increase income');
  if (Number(loan?.amount || 0) > annualIncome) recommendations.push('Consider a lower loan amount');

  if (recommendations.length === 0) {
    recommendations.push('Maintain current financial profile');
    recommendations.push('Keep debt-to-income ratio below 40%');
  }

  return recommendations;
};

const buildReportPayload = (loan) => {
  const confidence = getApprovalConfidence(loan);
  const dtiRatio = getDtiRatio(loan);

  return {
    applicant: {
      id: String(loan.user?._id || loan.user || ''),
      name: loan.applicantName,
      email: loan.applicantEmail || loan.user?.email || null,
      phone: loan.applicantPhone || null,
    },
    loan: {
      id: String(loan._id),
      amount: loan.amount,
      purpose: loan.purpose,
      tenureMonths: loan.loanTenure || null,
      status: loan.status,
      appliedAt: loan.createdAt,
    },
    metrics: {
      monthlyIncome: loan.monthlyIncome,
      annualIncome: Number(loan.monthlyIncome || 0) * 12,
      existingDebt: loan.existingDebt,
      creditScore: loan.creditScore,
      riskScore: loan.riskScore ?? 0,
      confidence,
      dtiRatio: Math.round(dtiRatio * 1000) / 10,
      riskLevel: loan.riskLevel || 'unknown',
    },
    decision: {
      result: getDecisionLabel(loan),
      aiReason: loan.aiReason || 'Standard risk assessment applied',
      path: buildDecisionPath(loan),
      recommendations: buildRecommendations(loan),
    },
    generatedAt: new Date().toISOString(),
  };
};

const buildPdfBuffer = (report) => {
  const stream = [];
  let currentY = 800;

  const text = (x, y, size, value) => {
    stream.push(`BT /F1 ${size} Tf ${x} ${y} Td (${escapePdfText(value)}) Tj ET`);
  };

  const line = (x1, y1, x2, y2) => {
    stream.push(`${x1} ${y1} m ${x2} ${y2} l S`);
  };

  const fillRect = (x, y, width, height, r, g, b) => {
    stream.push(`${r} ${g} ${b} rg ${x} ${y} ${width} ${height} re f`);
  };

  const wrapText = (value, maxChars = 78) => {
    const words = String(value).split(/\s+/);
    const lines = [];
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length > maxChars) {
        if (current) lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }

    if (current) lines.push(current);
    return lines;
  };

  const addWrappedText = (x, size, value, maxChars = 78, step = 16) => {
    for (const wrappedLine of wrapText(value, maxChars)) {
      text(x, currentY, size, wrappedLine);
      currentY -= step;
    }
  };

  text(50, currentY, 24, 'LendFlow AI Report');
  currentY -= 14;
  line(50, currentY, 545, currentY);
  currentY -= 28;
  text(50, currentY, 13, `Applicant: ${report.applicant.name}`);
  currentY -= 18;
  text(50, currentY, 13, `Risk Score: ${report.metrics.riskScore}`);
  currentY -= 18;
  text(50, currentY, 13, `Confidence: ${report.metrics.confidence}%`);
  currentY -= 18;
  text(50, currentY, 13, `Decision: ${report.decision.result}`);
  currentY -= 28;

  text(50, currentY, 15, 'Chart');
  currentY -= 18;
  fillRect(150, currentY - 7, 220, 10, 0.92, 0.94, 0.97);
  fillRect(150, currentY - 7, Math.round((report.metrics.riskScore / 100) * 220), 10, 0.0, 0.4, 0.25);
  text(50, currentY, 11, 'Risk Score');
  text(385, currentY, 11, `${report.metrics.riskScore}/100`);
  currentY -= 22;
  fillRect(150, currentY - 7, 220, 10, 0.92, 0.94, 0.97);
  fillRect(150, currentY - 7, Math.round((report.metrics.confidence / 100) * 220), 10, 0.1, 0.35, 0.75);
  text(50, currentY, 11, 'Confidence');
  text(385, currentY, 11, `${report.metrics.confidence}%`);
  currentY -= 32;

  text(50, currentY, 15, 'Decision Path');
  currentY -= 18;
  for (const step of report.decision.path) {
    text(60, currentY, 12, `${step.rule} -> ${step.result}`);
    currentY -= 18;
  }
  text(60, currentY, 12, `Result -> ${report.decision.result}`);
  currentY -= 28;

  text(50, currentY, 15, 'Recommendations');
  currentY -= 18;
  for (const recommendation of report.decision.recommendations) {
    addWrappedText(60, 12, `- ${recommendation}`, 74, 16);
  }
  currentY -= 8;

  text(50, currentY, 15, 'AI Notes');
  currentY -= 18;
  addWrappedText(60, 11, report.decision.aiReason, 82, 15);
  currentY -= 10;
  line(50, currentY, 545, currentY);
  currentY -= 18;
  text(50, currentY, 10, `Generated: ${new Date(report.generatedAt).toLocaleString('en-US')}`);
  currentY -= 14;
  text(50, currentY, 10, 'This decision is generated using explainable AI rules and lending heuristics.');

  const content = stream.join('\n');
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Count 1 /Kids [3 0 R] >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    `5 0 obj << /Length ${Buffer.byteLength(content, 'utf8')} >> stream\n${content}\nendstream endobj`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const object of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += `${object}\n`;
  }

  const xrefStart = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let index = 1; index < offsets.length; index += 1) {
    pdf += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return Buffer.from(pdf, 'utf8');
};

module.exports = {
  buildDecisionPath,
  buildRecommendations,
  buildReportPayload,
  buildPdfBuffer,
};
