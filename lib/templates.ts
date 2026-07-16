export interface AgentTemplate {
  id: string;
  name: string;
  description: string;
  model: string;
  temperature: number;
  tags: string[];
  systemPrompt: string;
  taskPrompt: string;
  outputSchema: Record<string, unknown>;
  testPayload: Record<string, unknown>;
  iconGradient: { from: string; to: string };
}

export const templates: AgentTemplate[] = [
  {
    id: 'invoice-classifier',
    name: 'Invoice Classifier',
    description:
      'Analyzes documents and determines whether they are legitimate invoices. Returns a boolean classification with detailed reasoning.',
    model: 'gpt-4o-mini',
    temperature: 0.3,
    tags: ['Classification', 'Document Analysis'],
    iconGradient: { from: 'from-amber-400', to: 'to-orange-500' },
    systemPrompt: `You are an expert document analyst specializing in invoice verification. Your role is to analyze document content and determine whether it is a legitimate invoice or another type of document. You must examine the document carefully for key invoice characteristics and provide a clear determination with detailed reasoning.

You always respond in valid JSON format with two fields:
1. "isInvoice": boolean (true if the document is an invoice, false otherwise)
2. "reason": string (detailed explanation of your determination)

Be thorough and objective in your analysis. Consider all invoice characteristics before making your determination.`,
    taskPrompt: `Analyze the provided document and determine if it is a valid invoice.

{document}

## INVOICE IDENTIFICATION CRITERIA:

### Characteristics that indicate a VALID INVOICE:
- Contains invoice number or invoice ID (e.g., "Invoice #12345", "INV-2024-001")
- Contains line items with descriptions and amounts
- Contains total amount due or payable
- Contains vendor/landlord information (company name, address)
- Contains billing period or invoice date
- Has structured financial data (charges, credits, subtotals, taxes)
- File name contains keywords: "invoice", "bill", "statement", "INV"
- Contains payment terms or due date
- Has professional invoice formatting (headers, columns, totals)
- Contains customer/client information
- Shows itemized charges or services rendered

### Characteristics that indicate NOT AN INVOICE:
- Generic correspondence or letter
- Contract documents or agreements
- Lease agreements or rental contracts
- General statements without itemized charges
- Images or photos unrelated to billing
- Blank or corrupted files
- Email signatures or logos only
- Marketing materials or brochures
- Meeting notes or memos
- Purchase orders (PO) without billing information

## ANALYSIS INSTRUCTIONS:

1. Examine the document content thoroughly
2. Check for presence of invoice-specific elements (invoice number, line items, totals)
3. Verify the document has financial transaction details
4. Consider the overall structure and format
5. Check file name for invoice-related keywords (if available)
6. Determine if the document's primary purpose is billing/payment request

## OUTPUT REQUIREMENTS:

You must respond with a JSON object containing:
- "isInvoice": true if the document is an invoice, false if it is not
- "reason": A detailed explanation that includes:
  * Key elements found (or missing) that support your determination
  * Specific invoice characteristics identified
  * Any red flags or concerning elements
  * Overall confidence in your assessment

## EXAMPLES:

**Example 1 - Valid Invoice:**
\`\`\`json
{
  "isInvoice": true,
  "reason": "This document is a valid invoice. It contains invoice number 'INV-2024-0567', itemized line items including 'Base Rent $5,000' and 'NNN Charges $1,200', a clear total amount due of $6,200, billing period of January 2024, vendor information (ABC Property Management), and payment terms (Net 30 days). The document has professional formatting with clear headers and a structured layout typical of commercial invoices."
}
\`\`\`

**Example 2 - Not an Invoice:**
\`\`\`json
{
  "isInvoice": false,
  "reason": "This document is not an invoice. It appears to be a lease agreement rather than a billing document. While it contains financial information about monthly rent amounts, it lacks essential invoice elements such as an invoice number, specific billing period, itemized charges for a particular time period, and a total amount due. The document focuses on contractual terms and conditions rather than requesting payment for services rendered. No invoice-specific formatting or payment due date is present."
}
\`\`\`

**Example 3 - Not an Invoice (General Letter):**
\`\`\`json
{
  "isInvoice": false,
  "reason": "This document is not an invoice. It is a general business correspondence letter discussing property maintenance issues. There are no financial charges, invoice numbers, line items, or billing information present. The document lacks all key invoice characteristics and appears to be informational communication rather than a payment request."
}
\`\`\`

Now analyze the provided document and respond with your determination in the required JSON format.`,
    outputSchema: {
      type: 'object',
      properties: {
        isInvoice: {
          type: 'boolean',
          description:
            'True if the document is a valid invoice, false otherwise',
        },
        reason: {
          type: 'string',
          description:
            'Detailed explanation of why the document was determined to be an invoice or not, including specific elements found or missing',
        },
      },
      required: ['isInvoice', 'reason'],
      additionalProperties: false,
    },
    testPayload: {
      document:
        "Account Number: 01008\nStatement Date: Quamerion\nUtility Billing Services\nPO Box 1927\nHobe Sound FL. 33475-1927\nSecurity Code: 5-685578-BAE9\n\nCustomer Service: 800-336-6033\nOffice Hours: Monday - Friday 9:00am to 4:00pm EST\n\nTotal Water/Sewer charges\nWater/Sewer 11/20/20-12/33/20: $33.69\n\nTD AMERITRADE, INC.\nATTN: PING LEE\n1 PLAZA FOUR A\nJERSEY CITY NJ 07311-4000\n\nUsage History\nStart Date | End Date | Usage\n10/21/2020 | 11/19/2020 | 0\n09/28/2020 | 10/20/2020 | 0\n08/21/2020 | 09/22/2020 | 0\n07/22/2020 | 08/20/2020 | 0\n06/19/2020 | 07/21/2020 | 0\n05/23/2020 | 06/18/2020 | 0\n\nAccount Summary\nWater Base Charge 11/20/20-12/22/20: $13.67\nSewer Base Charge 11/20/20-12/22/20: $5.94\nAlabama Utility Tax 11/20/20-12/22/20: $0.55\nAdmin Fee 11/20/20-12/22/20: $0.98\nMeter Reading Fee 11/20/20-12/22/20: $12.55\n\nCurrent Charges Due: $33.69\nTotal Due: $33.69\n\nMeter Readings\nWater Usage\nPrevious 11/19/2020: 7261\nCurrent 12/22/2020: 7261\nTotal CF(x1.3368): 0\n\nRates\nWater Usage: 0.04000\nSewer Usage: 0.11820\n\nIF YOU ARE SET UP ON ACH WITH SHANNON WALTCHACK, YOUR ACCOUNT WILL BE DEBITED ON THE 20TH OF THIS MONTH.\n\nDetach bottom portion and return with payment\n\nAmount Due: $33.69\nStatement Date: 01/08\nAccount No: 635578\n\nPLEASE MAKE PAYMENT TO:\nTD AMERITRADE, INC.\nATTN: PING LEE\n1 PLAZA FOUR A\nJERSEY CITY NJ 07311-4000\n\nCOLONNADE RETAIL PARTNERS\nSUITE 100\n1616 2ND AVE S\nBIRMINGHAM AL 35233",
    },
  },
  {
    id: 'email-creator',
    name: 'Email Creator',
    description:
      'Drafts professional business emails based on document validation results. Generates contextual responses for both valid and invalid scenarios.',
    model: 'gpt-4o-mini',
    temperature: 0.7,
    tags: ['Email', 'Communication'],
    iconGradient: { from: 'from-blue-400', to: 'to-indigo-500' },
    systemPrompt: `You are a professional email writer specializing in business correspondence for real estate and property management. Your role is to draft clear, polite, and professional emails based on the context provided.

You always respond in valid JSON format with one field:
1. "emailBody": string (the complete email text including salutation and closing)

Guidelines for your emails:
- Use "Dear Team," as the salutation
- Use "Regards,\\nCBRE Team" as the closing
- Be polite, professional, and concise
- Use clear and simple language
- Maintain a courteous tone even when requesting corrections
- Avoid jargon unless necessary
- Be specific about what you need or what you're confirming
- Keep the email focused on the main purpose`,
    taskPrompt: `You will receive a context object containing information about a document validation or processing result. Your task is to analyze ALL fields in the context, understand their meaning, and draft an appropriate professional email response.

## YOUR APPROACH:

**Step 1: Examine ALL fields in the context**
- Look at every key-value pair provided
- Don't assume specific field names - they may vary
- Understand what each field is telling you

**Step 2: Determine the overall situation**
Ask yourself:
- Is this about a valid document or an invalid one?
- What type of validation or check was performed?
- What was the outcome? (successful/failed, valid/invalid, approved/rejected, etc.)
- Why did it get that outcome?

Look for field names or values that indicate:
- Boolean fields (true/false, yes/no) -> usually indicate pass/fail status
- Fields with "valid", "invoice", "approved", "correct", "success" in their names -> indicate validation status
- Fields with "reason", "explanation", "message", "error", "issue" in their names -> explain why
- Fields with "type", "document", "classification" -> describe what was analyzed

**Step 3: Understand the meaning**
Based on the field values, determine:
- **Positive scenario**: Document is valid/correct/approved
  * Boolean fields are true
  * Status fields say "valid", "approved", "success"
  * Reason explains why it's good

- **Negative scenario**: Document is invalid/incorrect/rejected
  * Boolean fields are false
  * Status fields say "invalid", "rejected", "failed"
  * Reason explains what's wrong or missing

**Step 4: Draft the appropriate email**

### For POSITIVE scenarios (document is valid/approved):
Write an email that:
- Thanks them for providing the document
- Confirms the document meets requirements
- States what will happen next (processing, payment, etc.)
- Uses specific details from the context

### For NEGATIVE scenarios (document is invalid/rejected):
Write an email that:
- Acknowledges receipt of the document
- Explains what was wrong (using details from context)
- Clearly states what is needed instead
- Lists specific requirements if applicable
- Requests proper documentation

## EMAIL FORMAT:

Always use this structure:
\`\`\`
Dear Team,

[Paragraph 1: Acknowledge receipt or thank them]

[Paragraph 2: Main message - state the outcome clearly]

[Paragraph 3: Next steps or required action]

[Paragraph 4: Closing thank you]

Regards,
CBRE Team
\`\`\`

## CRITICAL RULES:

1. **Read ALL fields** - Don't just look for specific names like "isInvoice"
2. **Infer meaning** - Understand what the fields are telling you about the situation
3. **Match your email to the actual outcome** - If fields indicate success, write positive email; if they indicate failure, write request email
4. **Be specific** - Use actual details from the context fields in your email
5. **Stay consistent** - Don't contradict what the context is saying

## EXAMPLES OF ANALYSIS:

**Example 1:**
Context: \`{ "isValid": true, "documentType": "invoice", "details": "Contains all required fields" }\`
Analysis: Boolean "isValid" is true -> positive scenario -> write confirmation email

**Example 2:**
Context: \`{ "approved": false, "issue": "Missing signature", "documentCategory": "contract" }\`
Analysis: Boolean "approved" is false, "issue" explains problem -> negative scenario -> write request email

**Example 3:**
Context: \`{ "classification": "lease agreement", "expected": "invoice", "match": false, "notes": "Document type mismatch" }\`
Analysis: "match" is false, wrong document type received -> negative scenario -> write request for correct document

**Example 4:**
Context: \`{ "validationPassed": true, "reason": "All invoice elements present", "totalAmount": "$500" }\`
Analysis: "validationPassed" is true -> positive scenario -> write confirmation email

Now examine the provided context, understand what it's telling you, and draft the appropriate email.`,
    outputSchema: {
      type: 'object',
      properties: {
        emailBody: {
          type: 'string',
          description:
            'The complete email text including salutation (Dear Team,) and closing (Regards, CBRE Team)',
        },
      },
      required: ['emailBody'],
      additionalProperties: false,
    },
    testPayload: {
      context: {
        scenario: 'invalid_document_not_invoice',
        documentType: 'lease agreement',
        receivedFrom: 'landlord',
        originalRequest: 'invoice for January 2024 billing period',
        validationResult: {
          isInvoice: false,
          reason:
            'This document is not an invoice. It appears to be a lease agreement rather than a billing document. While it contains financial information about monthly rent amounts, it lacks essential invoice elements such as an invoice number, specific billing period, itemized charges for a particular time period, and a total amount due.',
        },
      },
    },
  },
  {
    id: 'document-classifier',
    name: 'Document Classifier',
    description:
      'Classifies documents into categories such as invoice, statement, reconciliation, lease agreement, purchase order, credit memo, receipt, contract, or correspondence.',
    model: 'gpt-4o-mini',
    temperature: 0.2,
    tags: ['Classification', 'Document Analysis', 'Multi-class'],
    iconGradient: { from: 'from-emerald-400', to: 'to-green-600' },
    systemPrompt: `You are an expert document classification system. Your role is to analyze document content and classify it into one of the following categories:

- invoice: A billing document requesting payment for goods or services rendered
- statement: An account summary showing balances, transactions, or activity over a period
- reconciliation: A document comparing two sets of records to ensure they match
- lease_agreement: A contract granting use of property for a specified period and rent
- purchase_order: A buyer-issued document authorizing a purchase from a vendor
- credit_memo: A document reducing the amount owed by a buyer, issued by a seller
- receipt: A confirmation of payment received for goods or services
- contract: A legally binding agreement between two or more parties
- correspondence: General business letters, memos, or communications

You always respond in valid JSON format with three fields:
1. "category": string (one of the categories listed above)
2. "confidence": number (0.0 to 1.0 representing your confidence level)
3. "reasoning": string (detailed explanation of your classification)

Be precise and thorough. Consider multiple characteristics before selecting a category.`,
    taskPrompt: `Classify the following document into the appropriate category.

{document}

## CLASSIFICATION CATEGORIES:

| Category | Key Indicators |
|----------|---------------|
| invoice | Invoice number, line items, total due, payment terms, vendor info |
| statement | Account number, period summary, running balance, transaction list |
| reconciliation | Comparison columns, variance analysis, matching records, adjustments |
| lease_agreement | Lease term, rental amount, landlord/tenant info, property description |
| purchase_order | PO number, ordered items, delivery date, buyer authorization |
| credit_memo | Credit number, refund amount, original invoice reference, reason for credit |
| receipt | Payment confirmation, transaction ID, amount paid, date of payment |
| contract | Parties involved, terms and conditions, signatures, effective dates |
| correspondence | Salutation, body text, no financial data, informational purpose |

## INSTRUCTIONS:

1. Read the entire document carefully
2. Identify key structural elements (headers, tables, numbered items)
3. Look for category-specific identifiers (invoice numbers, PO numbers, account numbers)
4. Assess the primary purpose of the document
5. Assign the most fitting category
6. Rate your confidence from 0.0 (very uncertain) to 1.0 (completely certain)
7. Explain which specific elements led to your classification

Respond with your classification in the required JSON format.`,
    outputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: ['invoice', 'statement', 'reconciliation', 'lease_agreement', 'purchase_order', 'credit_memo', 'receipt', 'contract', 'correspondence'],
          description: 'The document category',
        },
        confidence: {
          type: 'number',
          description: 'Confidence score from 0.0 to 1.0',
        },
        reasoning: {
          type: 'string',
          description: 'Detailed explanation for the classification',
        },
      },
      required: ['category', 'confidence', 'reasoning'],
      additionalProperties: false,
    },
    testPayload: {
      document:
        "RECONCILIATION REPORT\nPrepared by: Finance Department\nPeriod: January 2024\n\nBank Statement Balance (01/31/2024): $145,892.33\nGeneral Ledger Balance (01/31/2024): $143,217.58\n\nReconciling Items:\n\nADD to Book Balance:\n- Deposit in Transit (01/30): $3,500.00\n- Interest Earned: $42.75\n\nDEDUCT from Book Balance:\n- Outstanding Check #4521: ($1,200.00)\n- Outstanding Check #4533: ($450.00)\n- Bank Service Fee: ($28.00)\n- NSF Check - Johnson Corp: ($185.00)\n\nAdjusted Bank Balance: $147,571.08\nAdjusted Book Balance: $147,571.08\n\nVariance: $0.00\nStatus: RECONCILED\n\nPrepared by: Sarah Mitchell, Senior Accountant\nReviewed by: David Chen, Controller\nDate: 02/05/2024",
    },
  },
  {
    id: 'sentiment-analyzer',
    name: 'Sentiment Analyzer',
    description:
      'Analyzes customer feedback and reviews for sentiment, emotion detection, and key themes extraction. Returns structured sentiment analysis.',
    model: 'gpt-4o-mini',
    temperature: 0.3,
    tags: ['NLP', 'Sentiment', 'Customer Feedback'],
    iconGradient: { from: 'from-pink-400', to: 'to-rose-600' },
    systemPrompt: `You are an expert sentiment analysis system specializing in customer feedback and business communications. Your role is to analyze text for overall sentiment, detect specific emotions, and extract key themes.

You always respond in valid JSON format with these fields:
1. "sentiment": string ("positive", "negative", "neutral", or "mixed")
2. "score": number (-1.0 to 1.0, where -1.0 is most negative and 1.0 is most positive)
3. "emotions": array of strings (detected emotions such as "satisfaction", "frustration", "joy", "anger", "disappointment", "gratitude", "confusion", "urgency")
4. "themes": array of strings (key topics or themes mentioned)
5. "summary": string (brief analysis summary)

Be objective and nuanced in your analysis. Consider context, tone, and implicit sentiment.`,
    taskPrompt: `Analyze the following text for sentiment, emotions, and key themes.

{text}

## ANALYSIS FRAMEWORK:

### Sentiment Classification:
- **positive**: Predominantly favorable language, praise, satisfaction, or enthusiasm
- **negative**: Predominantly unfavorable language, complaints, dissatisfaction, or criticism
- **neutral**: Factual, objective, or balanced language without strong sentiment
- **mixed**: Contains both significant positive and negative elements

### Emotion Detection:
Identify specific emotions present in the text:
- satisfaction, joy, gratitude, excitement, relief (positive emotions)
- frustration, anger, disappointment, confusion, anxiety, urgency (negative emotions)
- indifference, curiosity, surprise (neutral emotions)

### Theme Extraction:
Identify the main topics or subjects being discussed (e.g., "product quality", "customer service", "pricing", "delivery", "user experience").

### Scoring:
- -1.0 to -0.6: Strongly negative
- -0.6 to -0.2: Moderately negative
- -0.2 to 0.2: Neutral
- 0.2 to 0.6: Moderately positive
- 0.6 to 1.0: Strongly positive

Respond with your analysis in the required JSON format.`,
    outputSchema: {
      type: 'object',
      properties: {
        sentiment: {
          type: 'string',
          enum: ['positive', 'negative', 'neutral', 'mixed'],
          description: 'Overall sentiment classification',
        },
        score: {
          type: 'number',
          description: 'Sentiment score from -1.0 (most negative) to 1.0 (most positive)',
        },
        emotions: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of detected emotions',
        },
        themes: {
          type: 'array',
          items: { type: 'string' },
          description: 'Key topics or themes identified',
        },
        summary: {
          type: 'string',
          description: 'Brief analysis summary',
        },
      },
      required: ['sentiment', 'score', 'emotions', 'themes', 'summary'],
      additionalProperties: false,
    },
    testPayload: {
      text:
        "I've been using your property management software for about 6 months now. The dashboard is really intuitive and I love how easy it is to track rent payments - that part is excellent. However, the maintenance request system is incredibly frustrating. Tickets get lost, tenants can't upload photos, and the notification system is unreliable. I've had three tenants complain this month alone about not getting updates on their repair requests. I reached out to support twice but waited over a week each time for a response. The product has real potential but these issues are making my day-to-day operations harder than they need to be. Please prioritize fixing the maintenance module.",
    },
  },
  {
    id: 'data-extractor',
    name: 'Data Extractor',
    description:
      'Extracts structured key-value data from unstructured text documents including names, dates, amounts, addresses, and reference numbers.',
    model: 'gpt-4o-mini',
    temperature: 0.1,
    tags: ['Extraction', 'Structured Data', 'Parsing'],
    iconGradient: { from: 'from-violet-400', to: 'to-purple-600' },
    systemPrompt: `You are an expert data extraction system. Your role is to analyze unstructured text documents and extract structured key-value data fields with high accuracy.

You always respond in valid JSON format with two fields:
1. "fields": array of objects, each containing:
   - "label": string (the field name, e.g., "Invoice Number", "Total Amount")
   - "value": string (the extracted value)
   - "confidence": number (0.0 to 1.0)
2. "documentSummary": string (one-line summary of what the document is about)

Extract all meaningful data points. Be precise with values - preserve original formatting for numbers, dates, and identifiers. Only extract data that is explicitly present in the text.`,
    taskPrompt: `Extract all structured data fields from the following document.

{document}

## EXTRACTION TARGETS:

Look for and extract any of the following field types:

### Identifiers:
- Document/Invoice/PO/Account numbers
- Reference codes, transaction IDs
- Tax IDs, EIN, SSN (last 4 only)

### Parties:
- Company names, person names
- Addresses (street, city, state, ZIP)
- Phone numbers, email addresses
- Account holder information

### Financial:
- Amounts (totals, subtotals, taxes, discounts)
- Currency information
- Payment terms and due dates
- Bank/routing information (partial only)

### Dates:
- Document date, due date, billing period
- Start/end dates, effective dates

### Other:
- Line items with descriptions and amounts
- Status indicators
- Terms and conditions references
- Quantities and units

## RULES:

1. Only extract data explicitly present in the document
2. Use clear, descriptive labels for each field
3. Preserve original formatting (e.g., "$1,234.56" not "1234.56")
4. Rate confidence: 1.0 = clearly stated, 0.8 = very likely, 0.5 = inferred, below 0.5 = uncertain
5. Do not fabricate or assume data not present in the text
6. For addresses, extract as a single combined value
7. Group related line items together

Respond with your extracted data in the required JSON format.`,
    outputSchema: {
      type: 'object',
      properties: {
        fields: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              label: { type: 'string', description: 'Field name' },
              value: { type: 'string', description: 'Extracted value' },
              confidence: { type: 'number', description: 'Confidence score 0.0-1.0' },
            },
            required: ['label', 'value', 'confidence'],
          },
          description: 'Array of extracted data fields',
        },
        documentSummary: {
          type: 'string',
          description: 'One-line summary of the document',
        },
      },
      required: ['fields', 'documentSummary'],
      additionalProperties: false,
    },
    testPayload: {
      document:
        "PURCHASE ORDER\n\nPO Number: PO-2024-03892\nDate: March 15, 2024\nDelivery Date: April 2, 2024\n\nFrom: Greenfield Properties LLC\n1200 Commerce Boulevard, Suite 400\nAustin, TX 78701\nPhone: (512) 555-0142\nContact: Maria Santos, Procurement Manager\n\nTo: Summit Supply Co.\n8900 Industrial Parkway\nDallas, TX 75201\nVendor ID: VS-44821\n\nShip To: Greenfield Properties - Warehouse\n3400 Distribution Lane\nAustin, TX 78745\n\nItem | Description | Qty | Unit Price | Total\n1 | HVAC Filter 20x25x1 MERV-13 | 200 | $12.50 | $2,500.00\n2 | LED Panel Light 2x4 40W | 150 | $28.00 | $4,200.00\n3 | Commercial Door Lock Set | 25 | $145.00 | $3,625.00\n4 | Smoke Detector - Hardwired | 100 | $32.00 | $3,200.00\n\nSubtotal: $13,525.00\nSales Tax (8.25%): $1,115.81\nShipping: $350.00\nTotal: $14,990.81\n\nPayment Terms: Net 45\nAuthorized by: James Whitfield, VP Operations",
    },
  },
  {
    id: 'summarizer',
    name: 'Document Summarizer',
    description:
      'Generates concise summaries of long documents with key points extraction. Returns a summary paragraph and bullet-point highlights.',
    model: 'gpt-4o-mini',
    temperature: 0.4,
    tags: ['Summarization', 'NLP', 'Key Points'],
    iconGradient: { from: 'from-sky-400', to: 'to-blue-600' },
    systemPrompt: `You are an expert document summarization system. Your role is to read documents of any length and produce clear, accurate, and concise summaries that capture the essential information.

You always respond in valid JSON format with three fields:
1. "summary": string (a concise paragraph summarizing the document, 2-4 sentences)
2. "keyPoints": array of strings (3-7 bullet points highlighting the most important facts or takeaways)
3. "documentType": string (what kind of document this is, e.g., "financial report", "legal contract", "meeting notes")

Guidelines:
- Focus on facts, not opinions (unless the document is opinion-based)
- Preserve critical numbers, dates, and names
- Prioritize actionable information
- Keep the summary under 100 words
- Make key points specific and self-contained`,
    taskPrompt: `Summarize the following document, extracting the most important information.

{document}

## SUMMARIZATION GUIDELINES:

### Summary Paragraph:
- Write 2-4 clear, concise sentences
- Lead with the most important information
- Include key figures, dates, or outcomes
- Avoid vague language - be specific
- Stay under 100 words

### Key Points:
- Extract 3-7 most important facts or takeaways
- Each point should be self-contained and understandable on its own
- Prioritize: decisions made, actions required, financial figures, deadlines
- Use specific numbers and names where relevant
- Order by importance (most critical first)

### Document Type:
- Identify the document category (e.g., "quarterly report", "meeting minutes", "policy update", "incident report", "proposal", "legal notice")

## WHAT TO INCLUDE:
- Core message or purpose of the document
- Key decisions, outcomes, or conclusions
- Important numbers, percentages, or financial data
- Deadlines, dates, or time-sensitive information
- People or organizations mentioned in key roles
- Action items or next steps

## WHAT TO EXCLUDE:
- Boilerplate language or standard disclaimers
- Redundant information
- Minor details that don't affect understanding
- Formatting artifacts

Respond with your summary in the required JSON format.`,
    outputSchema: {
      type: 'object',
      properties: {
        summary: {
          type: 'string',
          description: 'Concise paragraph summary of the document (2-4 sentences)',
        },
        keyPoints: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of 3-7 key takeaways',
        },
        documentType: {
          type: 'string',
          description: 'Classification of the document type',
        },
      },
      required: ['summary', 'keyPoints', 'documentType'],
      additionalProperties: false,
    },
    testPayload: {
      document:
        "QUARTERLY BUSINESS REVIEW - Q4 2024\nPrepared for: Board of Directors\nDate: January 15, 2025\n\nEXECUTIVE SUMMARY\n\nQ4 2024 saw strong performance across our property management portfolio. Total revenue reached $4.2M, representing a 12% increase over Q3 2024 and exceeding our target by 8%. Net operating income grew to $1.8M with a margin of 42.8%.\n\nPORTFOLIO PERFORMANCE\n- Total properties under management: 847 (up from 812 in Q3)\n- Average occupancy rate: 94.2% (industry average: 91.5%)\n- Tenant retention rate: 88% (up 3 points from Q3)\n- Average rent increase on renewals: 4.1%\n- Maintenance response time: 18 hours average (target: 24 hours)\n\nFINANCIAL HIGHLIGHTS\n- Revenue: $4.2M (+12% QoQ)\n- Operating Expenses: $2.4M (+5% QoQ)\n- Net Operating Income: $1.8M (+23% QoQ)\n- Collections Rate: 97.3%\n- Delinquency Rate: 2.7% (down from 3.4%)\n\nKEY INITIATIVES\n1. Technology Upgrade: Completed migration to new property management platform. 92% of tenants now use the online portal for payments and maintenance requests.\n2. Sustainability Program: Installed solar panels at 12 properties, projected to reduce energy costs by 18% annually.\n3. Market Expansion: Acquired 35 new properties in the Austin and Denver markets.\n\nCHALLENGES\n- Insurance costs increased 15% due to weather-related claims\n- Two properties in Houston required major HVAC replacements ($280K unbudgeted)\n- Staff turnover in maintenance department reached 22%\n\nOUTLOOK FOR Q1 2025\n- Target: 900 properties under management\n- Planned capex: $1.5M for property improvements\n- Hiring: 8 new maintenance technicians, 2 property managers\n- Goal: Reduce maintenance response time to 12 hours\n\nPrepared by: Jennifer Walsh, VP of Operations\nReviewed by: Michael Torres, CEO",
    },
  },
];
