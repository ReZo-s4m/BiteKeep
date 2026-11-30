import os
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    PageBreak,
    KeepTogether,
    HRFlowable,
    Image,
)
from reportlab.pdfgen import canvas

# Define brand color palette
PRIMARY = colors.HexColor("#E41D2D")        # BiteKeep Cranberry Red
PRIMARY_LIGHT = colors.HexColor("#FDF2F2")  # Tinted Cranberry
DARK = colors.HexColor("#1B1B1B")           # Charcoal / Ebony
DARK_PANEL = colors.HexColor("#262626")     # Rich Dark
SECONDARY = colors.HexColor("#397A52")     # Sage / Fresh Produce Green
SECONDARY_LIGHT = colors.HexColor("#F0F7F3")# Soft Green Tint
ACCENT_AMBER = colors.HexColor("#D97706")  # Amber / Warning
AMBER_LIGHT = colors.HexColor("#FFFBEB")   # Soft Amber Tint
BG_LIGHT = colors.HexColor("#F9F8F6")      # Warm Soft Off-White
TEXT_MUTED = colors.HexColor("#555555")    # Muted Slate
BORDER_LIGHT = colors.HexColor("#E2E0DB")  # Border Gray
WHITE = colors.HexColor("#FFFFFF")

class NumberedCanvas(canvas.Canvas):
    """
    Two-pass canvas to dynamically calculate and print total page count:
    'Page X of Y' on every page footer.
    """
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_decorations(num_pages)
            super().showPage()
        super().save()

    def draw_page_decorations(self, page_count):
        self.saveState()
        
        # Don't draw header/footer on cover page (page 1)
        if self._pageNumber > 1:
            # Running Header
            self.setFont("Helvetica-Bold", 8)
            self.setFillColor(PRIMARY)
            self.drawString(54, 792, "BITEKEEP")
            self.setFont("Helvetica", 8)
            self.setFillColor(TEXT_MUTED)
            self.drawString(104, 792, "|   Scalar Hackathon Round 2: Everyday Access for All")
            
            self.setStrokeColor(BORDER_LIGHT)
            self.setLineWidth(0.75)
            self.line(54, 784, 541, 784)
            
            # Running Footer
            self.line(54, 45, 541, 45)
            self.setFont("Helvetica", 8)
            self.setFillColor(TEXT_MUTED)
            self.drawString(54, 32, "BiteKeep — Voice-First Kitchen Intelligence (GitHub: ReZo-s4m/BiteKeep)")
            page_text = f"Page {self._pageNumber} of {page_count}"
            self.drawRightString(541, 32, page_text)
            
        self.restoreState()


def build_pitch_deck(filename="BiteKeep_Executive_Pitch_Deck.pdf"):
    # Margins: 0.75 in (54 pt) left/right, top 58 pt, bottom 54 pt
    doc = SimpleDocTemplate(
        filename,
        pagesize=A4,
        leftMargin=54,
        rightMargin=54,
        topMargin=58,
        bottomMargin=54,
    )

    styles = getSampleStyleSheet()

    # Custom typography hierarchy
    title_style = ParagraphStyle(
        "CoverTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=28,
        leading=34,
        textColor=DARK,
        spaceAfter=5,
    )

    tagline_style = ParagraphStyle(
        "CoverTagline",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=13,
        leading=17,
        textColor=PRIMARY,
        spaceAfter=14,
    )

    h1_style = ParagraphStyle(
        "SectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=17,
        leading=21,
        textColor=DARK,
        spaceAfter=3,
    )

    h2_style = ParagraphStyle(
        "SubSectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=10.5,
        leading=14,
        textColor=DARK,
        spaceAfter=3,
    )

    subtitle_style = ParagraphStyle(
        "SectionSub",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=12.5,
        textColor=TEXT_MUTED,
        spaceAfter=9,
    )

    body_style = ParagraphStyle(
        "BodyDark",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8,
        leading=11.5,
        textColor=DARK,
    )

    body_muted = ParagraphStyle(
        "BodyMuted",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7.5,
        leading=10.5,
        textColor=TEXT_MUTED,
    )

    bold_label = ParagraphStyle(
        "BoldLabel",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=8,
        leading=11,
        textColor=DARK,
    )

    white_body = ParagraphStyle(
        "WhiteBody",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8,
        leading=11.5,
        textColor=WHITE,
    )

    callout_text = ParagraphStyle(
        "CalloutText",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8,
        leading=11.5,
        textColor=DARK,
    )

    table_header = ParagraphStyle(
        "TableHeader",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=7.5,
        leading=9.5,
        textColor=DARK,
    )

    table_cell = ParagraphStyle(
        "TableCell",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=7,
        leading=9.5,
        textColor=DARK,
    )

    story = []

    # =========================================================================
    # SLIDE 1: COVER SLIDE & CORE THESIS
    # =========================================================================
    story.append(Spacer(1, 14))
    story.append(Paragraph("BiteKeep", title_style))
    story.append(Paragraph("&ldquo;Your kitchen remembers. You just talk.&rdquo;", tagline_style))
    story.append(HRFlowable(width="100%", thickness=2.5, color=PRIMARY, spaceAfter=12))

    cover_cards = [
        [
            Paragraph("<b>Challenge Theme</b>", bold_label),
            Paragraph("<b>Scalar Hackathon Round 2: Everyday Access for All</b>", body_style),
        ],
        [
            Paragraph("<b>One Core Flow</b>", bold_label),
            Paragraph("<b>Speak Groceries &rarr; Confirm & Track Expiry &rarr; Get Meal Rescue Suggestions.</b> Eliminates typing friction by transforming natural speech into automated kitchen intelligence.", body_style),
        ],
        [
            Paragraph("<b>Multilingual Reality</b>", bold_label),
            Paragraph("Native voice-first accessibility across <b>English</b>, <b>Hinglish</b> (<i>'Doodh aur tamatar add karo'</i>), and <b>Telugu</b> (<i>'పాలకూర మరియు టమోటాలు'</i>).", body_style),
        ],
        [
            Paragraph("<b>Repository & Prototype</b>", bold_label),
            Paragraph("<b>GitHub:</b> <font color='#E41D2D'>https://github.com/ReZo-s4m/BiteKeep</font> (Public repository, runs offline without secret API keys, 21-step integration test suite passing 100%).", body_style),
        ],
    ]
    t_cover = Table(cover_cards, colWidths=[120, 367])
    t_cover.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING", (0,0), (-1,-1), 9),
        ("RIGHTPADDING", (0,0), (-1,-1), 9),
    ]))
    story.append(t_cover)
    story.append(Spacer(1, 12))

    # Hero visual preview
    if os.path.exists("docs/screenshots/overview-hero.jpg"):
        img_hero = Image("docs/screenshots/overview-hero.jpg", width=487, height=215)
        story.append(img_hero)
    story.append(Spacer(1, 10))

    banner_table = Table([[
        Paragraph(
            "<b>Round 2 Executive Summary:</b> Voice-Driven Grocery Intake &bull; Gemini 3.1 Flash-Lite AI Copilot &bull; Multi-Day Food Rescue Plans &bull; Duplicate-Free Kirana Orders &bull; Fully Operational Prototype",
            white_body
        )
    ]], colWidths=[487])
    banner_table.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), DARK),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("TOPPADDING", (0,0), (-1,-1), 8),
        ("BOTTOMPADDING", (0,0), (-1,-1), 8),
        ("LEFTPADDING", (0,0), (-1,-1), 12),
        ("RIGHTPADDING", (0,0), (-1,-1), 12),
    ]))
    story.append(banner_table)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 2: THE REAL PROBLEM IN INDIAN KITCHENS
    # =========================================================================
    story.append(Paragraph("The Problem in Indian Kitchens", h1_style))
    story.append(Paragraph("Food waste is not deliberate—it is a friction problem created by busy urban routines.", subtitle_style))
    story.append(Spacer(1, 4))

    problem_cards = [
        [
            Paragraph("<b>1. Highly Perishable Staples</b>", bold_label),
            Paragraph("<b>2. The Typing Friction Barrier</b>", bold_label),
        ],
        [
            Paragraph("Indian cooking is heavily centered on fresh produce and dairy with short shelf-lives: milk, paneer, spinach, coriander, and tomatoes. Groceries get placed deep in refrigerator shelves and spoil before families remember to use them.", body_style),
            Paragraph("Existing kitchen apps require manual text entry, barcode scans, and complex category selectors. After returning home tired with grocery bags, nobody wants to type. Manual apps are abandoned almost immediately.", body_style),
        ],
        [
            Paragraph("<b>3. Accidental Duplicate Purchases</b>", bold_label),
            Paragraph("<b>4. Messy Cooking Environment</b>", bold_label),
        ],
        [
            Paragraph("When family members visit local Kirana stores or open quick-commerce apps, they guess what is already stocked at home. Households routinely repurchase items they already have while older inventory rots.", body_style),
            Paragraph("Cooking is a hands-on activity involving water, oil, turmeric, and flour. Home cooks cannot touch screens while cooking to look up substitutions, verify cooking times, or check recipe steps.", body_style),
        ],
    ]
    t_prob = Table(problem_cards, colWidths=[238, 239])
    t_prob.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING", (0,0), (-1,-1), 9),
        ("RIGHTPADDING", (0,0), (-1,-1), 9),
    ]))
    story.append(t_prob)
    story.append(Spacer(1, 12))

    story.append(Paragraph("Household Savings Benchmark & Methodology", h2_style))
    story.append(Spacer(1, 2))

    savings_box = [
        [
            Paragraph("<b>Illustrative Urban Household Benchmark:</b>", bold_label),
        ],
        [
            Paragraph(
                "&bull; <b>Monthly Grocery Spend:</b> An average urban middle-income household in Tier-1/2 Indian cities spends approximately <b>Rs. 12,000 to Rs. 15,000 per month</b> on groceries and dairy.<br/>"
                "&bull; <b>Estimated Waste & Duplicate Loss:</b> Industry estimates indicate ~8% to 12% of purchased fresh groceries spoil or are redundantly purchased due to lack of visibility.<br/>"
                "&bull; <b>Target Savings:</b> Preventing forgotten milk, paneer, and greens while stopping duplicate Kirana purchases represents an estimated <b>Rs. 1,200 to Rs. 1,500 monthly savings</b> per household. <i>(Note: Stated as an illustrative model; actual savings vary by household size, dietary patterns, and cooking frequency.)</i>",
                callout_text
            )
        ]
    ]
    t_savings = Table(savings_box, colWidths=[487])
    t_savings.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), AMBER_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, ACCENT_AMBER),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 7),
        ("BOTTOMPADDING", (0,0), (-1,-1), 7),
        ("LEFTPADDING", (0,0), (-1,-1), 10),
        ("RIGHTPADDING", (0,0), (-1,-1), 10),
    ]))
    story.append(t_savings)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 3: ADDRESSABLE MARKET & TARGET USERS
    # =========================================================================
    story.append(Paragraph("Addressable Market & Target Users", h1_style))
    story.append(Paragraph("Quantifying the Indian household opportunity for voice-first grocery management.", subtitle_style))
    story.append(Spacer(1, 4))

    market_data = [
        [
            Paragraph("<b>Market Tier</b>", table_header),
            Paragraph("<b>Scale & Definition</b>", table_header),
            Paragraph("<b>Rationale & Strategic Value</b>", table_header),
        ],
        [
            Paragraph("<b>TAM</b><br/>Total Addressable", table_cell),
            Paragraph("<b>~330M Households</b><br/>All Indian households across urban and rural demographics.", table_cell),
            Paragraph("India represents over $600 Billion in annual grocery and food expenditure, dominated by perishable staples and local Kirana commerce.", table_cell),
        ],
        [
            Paragraph("<b>SAM</b><br/>Serviceable Addressable", table_cell),
            Paragraph("<b>~90M Urban Households</b><br/>Urban Indian homes with active smartphone connectivity.", table_cell),
            Paragraph("Urban homes regularly purchase fresh produce, use WhatsApp for neighbourhood Kirana communication, and struggle with food storage visibility.", table_cell),
        ],
        [
            Paragraph("<b>SOM</b><br/>Serviceable Obtainable", table_cell),
            Paragraph("<b>~25M Tier-1/2 Households</b><br/>Middle-to-high income urban households spending Rs. 10,000+/mo on groceries.", table_cell),
            Paragraph("Dual-income professionals, nuclear families, and tech-forward homes in cities like Bengaluru, Hyderabad, NCR, Mumbai, and Pune seeking waste reduction.", table_cell),
        ],
    ]
    t_market = Table(market_data, colWidths=[95, 175, 217])
    t_market.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), PRIMARY_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING", (0,0), (-1,-1), 7),
        ("RIGHTPADDING", (0,0), (-1,-1), 7),
    ]))
    story.append(t_market)
    story.append(Spacer(1, 12))

    story.append(Paragraph("Target User Personas", h2_style))
    story.append(Spacer(1, 2))

    user_cards = [
        [
            Paragraph("<b>Persona A: Busy Working Couples</b>", bold_label),
            Paragraph("<b>Persona B: Multi-Generational Families</b>", bold_label),
        ],
        [
            Paragraph("<b>Profile:</b> Young professionals working long hours in tech/services.<br/><b>Pain:</b> Groceries bought over weekends spoil unnoticed in fridge.<br/><b>Voice Fix:</b> 4-second spoken log while unpacking; proactive dinner plans.", body_style),
            Paragraph("<b>Profile:</b> Homemakers and elders managing kitchen operations.<br/><b>Pain:</b> Uncomfortable typing in English; prefer speaking their language.<br/><b>Voice Fix:</b> Speak naturally in native Telugu or Hinglish with audio readout.", body_style),
        ],
        [
            Paragraph("<b>Persona C: Active In-Kitchen Cooks</b>", bold_label),
            Paragraph("<b>Persona D: Smart Kirana Shoppers</b>", bold_label),
        ],
        [
            Paragraph("<b>Profile:</b> Daily home cooks preparing multi-course Indian meals.<br/><b>Pain:</b> Messy hands cannot touch phone screens for substitutions.<br/><b>Voice Fix:</b> Hands-free voice assistant answers culinary questions live.", body_style),
            Paragraph("<b>Profile:</b> Family grocery planners managing recurring weekly orders.<br/><b>Pain:</b> Accidental duplicate purchases waste hundreds of rupees.<br/><b>Voice Fix:</b> Pre-send WhatsApp Kirana check warns of existing inventory.", body_style),
        ],
    ]
    t_users = Table(user_cards, colWidths=[238, 239])
    t_users.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING", (0,0), (-1,-1), 8),
        ("RIGHTPADDING", (0,0), (-1,-1), 8),
    ]))
    story.append(t_users)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 4: THE UNMISTAKABLE VOICE-FIRST CORE FLOW
    # =========================================================================
    story.append(Paragraph("The Unmistakable Voice-First Core Flow", h1_style))
    story.append(Paragraph("The single end-to-end user journey driving BiteKeep: Speak &rarr; Confirm &rarr; Rescue.", subtitle_style))
    story.append(Spacer(1, 4))

    # Real UI Screenshots row: Voice Intake & Copilot
    if os.path.exists("docs/screenshots/smart-intake-modal.jpg") and os.path.exists("docs/screenshots/byte-ai-copilot.jpg"):
        img_intake = Image("docs/screenshots/smart-intake-modal.jpg", width=238, height=140)
        img_copilot = Image("docs/screenshots/byte-ai-copilot.jpg", width=238, height=140)
        t_shot_flow = Table([
            [img_intake, img_copilot],
            [
                Paragraph("<b>Step 1 & 2: Voice Grocery Dictation</b><br/>User speaks loose produce in English, Hinglish, or Telugu. Live recognition parses line items and assigns shelf-lives.", body_muted),
                Paragraph("<b>Step 3: Byte AI Meal Rescue Advice</b><br/>Floating copilot identifies expiring ingredients and suggests actionable meals to prevent domestic waste.", body_muted),
            ]
        ], colWidths=[240, 240])
        t_shot_flow.setStyle(TableStyle([
            ("VALIGN", (0,0), (-1,-1), "TOP"),
            ("LEFTPADDING", (0,0), (-1,-1), 0),
            ("RIGHTPADDING", (0,0), (-1,-1), 0),
            ("TOPPADDING", (0,0), (-1,-1), 2),
            ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ]))
        story.append(t_shot_flow)
        story.append(Spacer(1, 8))

    core_flow_table = [
        [
            Paragraph("<b>Stage</b>", table_header),
            Paragraph("<b>User Spoken Interaction</b>", table_header),
            Paragraph("<b>BiteKeep System Execution</b>", table_header),
        ],
        [
            Paragraph("<b>1. Voice Intake</b>", table_cell),
            Paragraph("User holds mic and speaks:<br/><i>'I bought one litre milk, four tomatoes, and 200g paneer'</i><br/>(or Hinglish / Telugu equivalent)", table_cell),
            Paragraph("Web Speech captures speech locally. Gemini 3.1 Flash-Lite parses items into structured JSON, normalizes units, tags default storage (Fridge), and calculates shelf life.", table_cell),
        ],
        [
            Paragraph("<b>2. Instant Confirmation</b>", table_cell),
            Paragraph("User glances at high-contrast review matrix and taps <b>Confirm</b> (or adjusts quantity).", table_cell),
            Paragraph("Inventory updates instantly. Freshness Life Gauges calculate urgency score based on expiry dates (Critical: Paneer, Milk; Safe: Atta, Rice).", table_cell),
        ],
        [
            Paragraph("<b>3. Meal Rescue Suggestion</b>", table_cell),
            Paragraph("User asks Byte AI:<br/><i>'What can I cook before my milk and tomatoes expire?'</i>", table_cell),
            Paragraph("AI pairs expiring milk, tomatoes, and paneer into immediate recipes (e.g. <b>Tomato Paneer Curry</b>). Cook Mode launches with step timers and auto-deduction.", table_cell),
        ],
    ]
    t_core_flow = Table(core_flow_table, colWidths=[95, 195, 197])
    t_core_flow.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING", (0,0), (-1,-1), 7),
        ("RIGHTPADDING", (0,0), (-1,-1), 7),
    ]))
    story.append(t_core_flow)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 5: FULL-STACK ARCHITECTURE & VERIFIED TECH STACK
    # =========================================================================
    story.append(Paragraph("Technical Architecture & Storage", h1_style))
    story.append(Paragraph("Consistent with the GitHub repository code, Docker Compose, and Prisma schema.", subtitle_style))
    story.append(Spacer(1, 4))

    tech_stack_cards = [
        [
            Paragraph("<b>1. Frontend & Client Voice</b>", bold_label),
            Paragraph("<b>2. Intelligence & AI Reasoning</b>", bold_label),
        ],
        [
            Paragraph(
                "&bull; <b>Framework:</b> Next.js 16 (App Router) + React 19.<br/>"
                "&bull; <b>Styling & Motion:</b> Tailwind CSS v4, Framer Motion.<br/>"
                "&bull; <b>Speech Layer:</b> Client-side Web Speech Recognition API (runs on-device with zero latency) + MediaRecorder fallback.<br/>"
                "&bull; <b>Speech Locales:</b> <code>en-IN</code>, <code>hi-IN</code>, <code>te-IN</code>.",
                body_style
            ),
            Paragraph(
                "&bull; <b>Primary Model:</b> Google Gemini 3.1 Flash-Lite (via <code>@google/genai</code> SDK, <code>v1beta</code>).<br/>"
                "&bull; <b>Strict JSON Schema:</b> Type-enforced schemas for extracted items, query classification, and confirmation states.<br/>"
                "&bull; <b>Timeout Protection:</b> 12s timeout with automated failover handling.",
                body_style
            ),
        ],
        [
            Paragraph("<b>3. Hybrid Storage Architecture</b>", bold_label),
            Paragraph("<b>4. Precise Offline Scope</b>", bold_label),
        ],
        [
            Paragraph(
                "&bull; <b>Production / Containers:</b> PostgreSQL 16 container managed via Prisma ORM (configured in <code>compose.yaml</code> and <code>backend/prisma/schema.prisma</code>).<br/>"
                "&bull; <b>Local Dev Prototype:</b> Node.js server with file-backed JSON database (<code>backend/data/kitchen-db.json</code>) for zero-setup running.<br/>"
                "&bull; <b>Client Cache:</b> <code>localStorage</code> for sub-millisecond offline reads.",
                body_style
            ),
            Paragraph(
                "&bull; <b>What Works Offline:</b> Web Speech in Chromium browsers, local regex ingredient catalog, inventory search/updates, cached recipe steps, step timers, and pre-programmed Telugu/English replies.<br/>"
                "&bull; <b>What Requires Network:</b> Open-ended conversational reasoning and Base64 audio transcription via Gemini API.",
                body_style
            ),
        ],
    ]
    t_tech = Table(tech_stack_cards, colWidths=[238, 239])
    t_tech.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING", (0,0), (-1,-1), 8),
        ("RIGHTPADDING", (0,0), (-1,-1), 8),
    ]))
    story.append(t_tech)
    story.append(Spacer(1, 12))

    diag_box = [
        [
            Paragraph("<b>Verified System Data Flow:</b>", bold_label),
        ],
        [
            Paragraph(
                "<b>[Spoken Voice]</b> &rarr; <b>[Web Speech API (Client)]</b> &rarr; <b>[Next.js API Route (JSON Schema)]</b> &rarr; "
                "<b>[Google Gemini 3.1 Flash-Lite]</b> <i>(or Offline Regex Parser if rate-limited)</i> &rarr; "
                "<b>[Hybrid DB: Postgres / Prisma / JSON Store]</b> &rarr; <b>[Freshness Gauge & Rescue Hub UI]</b>",
                callout_text
            )
        ]
    ]
    t_diag = Table(diag_box, colWidths=[487])
    t_diag.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), SECONDARY_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, SECONDARY),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING", (0,0), (-1,-1), 9),
        ("RIGHTPADDING", (0,0), (-1,-1), 9),
    ]))
    story.append(t_diag)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 6: DOWNSTREAM DEPENDENCIES, COSTS & RISKS
    # =========================================================================
    story.append(Paragraph("Dependencies, Costs & Availability Risks", h1_style))
    story.append(Paragraph("Transparent evaluation of critical platform services, unit costs, and failure mitigations.", subtitle_style))
    story.append(Spacer(1, 4))

    dep_matrix = [
        [
            Paragraph("<b>Downstream Service</b>", table_header),
            Paragraph("<b>Unit Cost Structure</b>", table_header),
            Paragraph("<b>Availability Risk</b>", table_header),
            Paragraph("<b>Architectural Mitigation</b>", table_header),
        ],
        [
            Paragraph("<b>Google Gemini API</b><br/>(Gemini 3.1 Flash-Lite)", table_cell),
            Paragraph("~$0.075 / 1M input tokens.<br/>&lt; Rs. 0.005 per intake query.<br/>Extremely cost-effective.", table_cell),
            Paragraph("HTTP 429 quota exhaustion, cloud latency spikes, or temporary API downtime.", table_cell),
            Paragraph("Automated failover to local deterministic regex catalog. Core grocery extraction continues uninterrupted.", table_cell),
        ],
        [
            Paragraph("<b>Web Speech Recognition</b><br/>(Chromium on-device)", table_cell),
            Paragraph("<b>Free</b><br/>Runs on device hardware via native browser speech engine.", table_cell),
            Paragraph("Limited support on Safari/iOS browsers; microphone permission denial by user.", table_cell),
            Paragraph("MediaRecorder fallback records audio and streams Base64 chunks to server; manual text input always available.", table_cell),
        ],
        [
            Paragraph("<b>PostgreSQL 16</b><br/>(Prisma ORM)", table_cell),
            Paragraph("Free for local Docker / prototype.<br/>~$15–$25/mo for managed cloud DB in production.", table_cell),
            Paragraph("Cloud connection dropout or database maintenance window.", table_cell),
            Paragraph("Client-side localStorage caching ensures user can browse inventory and recipes even during DB partitions.", table_cell),
        ],
        [
            Paragraph("<b>WhatsApp Web / wa.me</b><br/>(Kirana Order Restock)", table_cell),
            Paragraph("<b>Free</b><br/>Client-side deep links (wa.me) require no paid API.", table_cell),
            Paragraph("Recipient phone number format errors or WhatsApp app not installed.", table_cell),
            Paragraph("1-click Copy Order Text button and standard SMS fallback ensure order can always be sent.", table_cell),
        ],
    ]
    t_dep_matrix = Table(dep_matrix, colWidths=[105, 105, 137, 140])
    t_dep_matrix.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), PRIMARY_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 5),
        ("BOTTOMPADDING", (0,0), (-1,-1), 5),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
        ("RIGHTPADDING", (0,0), (-1,-1), 6),
    ]))
    story.append(t_dep_matrix)
    story.append(Spacer(1, 12))

    story.append(Paragraph("Risk Management Summary", h2_style))
    story.append(Spacer(1, 2))

    risk_box = [
        [
            Paragraph("<b>Key Engineering Principle: Graceful Degradation</b>", bold_label),
        ],
        [
            Paragraph(
                "BiteKeep is designed with a layered resilience model. If third-party AI APIs become unreachable, the application "
                "degrades gracefully to built-in deterministic rules rather than crashing. Users can still track perishables, review "
                "expiring recipes, and send WhatsApp Kirana restocks without cloud dependency.",
                callout_text
            )
        ]
    ]
    t_risk = Table(risk_box, colWidths=[487])
    t_risk.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING", (0,0), (-1,-1), 9),
        ("RIGHTPADDING", (0,0), (-1,-1), 9),
    ]))
    story.append(t_risk)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 7: ROLLOUT & GO-TO-MARKET (GTM) PLAN
    # =========================================================================
    story.append(Paragraph("Rollout & Go-To-Market (GTM) Plan", h1_style))
    story.append(Paragraph("How BiteKeep will find, onboard, and retain its first 10,000 active urban households.", subtitle_style))
    story.append(Spacer(1, 4))

    gtm_pillars = [
        [
            Paragraph("<b>Pillar 1: User Acquisition</b>", bold_label),
            Paragraph("<b>Pillar 2: Zero-Friction Onboarding</b>", bold_label),
        ],
        [
            Paragraph(
                "&bull; <b>RWA & Apartment Societies:</b> Partner with Resident Welfare Associations in Bengaluru and Hyderabad via society WhatsApp groups and MyGate noticeboards.<br/>"
                "&bull; <b>Food Influencer Co-Creation:</b> Partner with micro-creators demonstrating zero-waste cooking using forgotten ingredients.<br/>"
                "&bull; <b>Kirana Merchant Posters:</b> QR-code flyers at neighbourhood checkout counters: <i>'Check your fridge before you buy'</i>.",
                body_style
            ),
            Paragraph(
                "&bull; <b>Zero App Store Friction:</b> Operates as a responsive web app (PWA); users test voice entry instantly without an install.<br/>"
                "&bull; <b>15-Second First Voice Test:</b> Prompts user to speak 3 items they bought today to see immediate extraction & shelf-life calculation.<br/>"
                "&bull; <b>Pre-Configured Staples:</b> Common Indian pantry items (salt, oil, rice, atta) initialized automatically.",
                body_style
            ),
        ],
        [
            Paragraph("<b>Pillar 3: Daily Retention Loops</b>", bold_label),
            Paragraph("<b>Pillar 4: Organic Referral Engine</b>", bold_label),
        ],
        [
            Paragraph(
                "&bull; <b>Morning Rescue Alert:</b> Daily notification highlighting items requiring cooking today.<br/>"
                "&bull; <b>In-Cook Voice Helper:</b> Cooks rely on hands-free advice during meal prep.<br/>"
                "&bull; <b>Duplicate Prevention Alert:</b> High-value alert during restock stops unnecessary spending, building trust.",
                body_style
            ),
            Paragraph(
                "&bull; <b>Zero-Waste Streak Cards:</b> Verified WhatsApp share cards celebrating zero-waste milestones (<i>'7 Days Zero Waste Streak on BiteKeep — Saved Rs. 420'</i>).<br/>"
                "&bull; <b>Kirana Restock Message Tag:</b> Formatted order messages include a subtle referral tag: <i>'— Sent via BiteKeep Smart Kitchen'</i>.",
                body_style
            ),
        ],
    ]
    t_gtm = Table(gtm_pillars, colWidths=[238, 239])
    t_gtm.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING", (0,0), (-1,-1), 8),
        ("RIGHTPADDING", (0,0), (-1,-1), 8),
    ]))
    story.append(t_gtm)
    story.append(Spacer(1, 12))

    story.append(Paragraph("3-Phase Execution Roadmap", h2_style))
    story.append(Spacer(1, 2))

    phases_data = [
        [
            Paragraph("<b>Phase</b>", table_header),
            Paragraph("<b>Timeline</b>", table_header),
            Paragraph("<b>Target Milestones</b>", table_header),
            Paragraph("<b>Key Metric</b>", table_header),
        ],
        [
            Paragraph("<b>Phase 1: Pilot</b>", table_cell),
            Paragraph("Months 1–2", table_cell),
            Paragraph("100 households in 5 gated communities in Bengaluru/Hyderabad. Daily voice entry validation.", table_cell),
            Paragraph("Voice entry frequency per week.", table_cell),
        ],
        [
            Paragraph("<b>Phase 2: Expansion</b>", table_cell),
            Paragraph("Months 3–5", table_cell),
            Paragraph("Expand to 2,000 households. Onboard 50 partner Kiranas receiving formatted WhatsApp orders.", table_cell),
            Paragraph("Weekly active cooks; Kirana duplicate drops.", table_cell),
        ],
        [
            Paragraph("<b>Phase 3: Scale</b>", table_cell),
            Paragraph("Months 6–9", table_cell),
            Paragraph("Launch dedicated WhatsApp voice-note bot (users forward audio directly to BiteKeep number).", table_cell),
            Paragraph("10,000 active urban households.", table_cell),
        ],
    ]
    t_phases = Table(phases_data, colWidths=[95, 75, 227, 90])
    t_phases.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 5),
        ("BOTTOMPADDING", (0,0), (-1,-1), 5),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
        ("RIGHTPADDING", (0,0), (-1,-1), 6),
    ]))
    story.append(t_phases)

    story.append(PageBreak())

    # =========================================================================
    # SLIDE 8: IMPACT & SUBMISSION CHECKLIST
    # =========================================================================
    story.append(Paragraph("Impact & Submission Checklist", h1_style))
    story.append(Paragraph("A verified prototype meeting all Round 2 hackathon requirements.", subtitle_style))
    story.append(Spacer(1, 4))

    # Screenshots row: Inventory & Rescue Hub
    if os.path.exists("docs/screenshots/my-kitchen-inventory.jpg") and os.path.exists("docs/screenshots/rescue-hub-radar.jpg"):
        img_kitchen = Image("docs/screenshots/my-kitchen-inventory.jpg", width=238, height=135)
        img_rescue = Image("docs/screenshots/rescue-hub-radar.jpg", width=238, height=135)
        t_shot_summary = Table([
            [img_kitchen, img_rescue],
            [
                Paragraph("<b>My Kitchen Inventory:</b> Search, category filters, and live freshness life gauges.", body_muted),
                Paragraph("<b>Rescue Hub:</b> Active 3-Day Plan pairing expiring items into scheduled meals.", body_muted),
            ]
        ], colWidths=[240, 240])
        t_shot_summary.setStyle(TableStyle([
            ("VALIGN", (0,0), (-1,-1), "TOP"),
            ("LEFTPADDING", (0,0), (-1,-1), 0),
            ("RIGHTPADDING", (0,0), (-1,-1), 0),
            ("TOPPADDING", (0,0), (-1,-1), 2),
            ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ]))
        story.append(t_shot_summary)
        story.append(Spacer(1, 8))

    eval_table = [
        [
            Paragraph("<b>Round 2 Evaluation Requirement</b>", table_header),
            Paragraph("<b>BiteKeep Implementation Status</b>", table_header),
            Paragraph("<b>Result</b>", table_header),
        ],
        [
            Paragraph("<b>Real Problem in India</b>", table_cell),
            Paragraph("Tackles household perishable food spoilage (greens, paneer, milk), friction of manual typing, and duplicate Kirana purchasing.", table_cell),
            Paragraph("<b>CONFIRMED</b>", table_cell),
        ],
        [
            Paragraph("<b>Everyday Access for All Theme</b>", table_cell),
            Paragraph("Voice-first natural speech removes typing and literacy barriers across English, Hinglish, and Telugu.", table_cell),
            Paragraph("<b>CONFIRMED</b>", table_cell),
        ],
        [
            Paragraph("<b>One Core Flow</b>", table_cell),
            Paragraph("Clearly defined golden path: Spoken grocery input &rarr; Confirmation & expiry tagging &rarr; Expiring meal rescue recommendation.", table_cell),
            Paragraph("<b>CONFIRMED</b>", table_cell),
        ],
        [
            Paragraph("<b>Addressable Market & GTM Plan</b>", table_cell),
            Paragraph("Detailed TAM/SAM/SOM for India (~25M target urban homes) + actionable RWA society acquisition and retention loops.", table_cell),
            Paragraph("<b>CONFIRMED</b>", table_cell),
        ],
        [
            Paragraph("<b>Dependencies & Availability Risks</b>", table_cell),
            Paragraph("Unit costs (Gemini token pricing) and availability risks evaluated with verified local fallback mitigations.", table_cell),
            Paragraph("<b>CONFIRMED</b>", table_cell),
        ],
        [
            Paragraph("<b>Public GitHub Repository</b>", table_cell),
            Paragraph("Public repository at <b>https://github.com/ReZo-s4m/BiteKeep</b>. Operates with zero API keys required for evaluation.", table_cell),
            Paragraph("<b>CONFIRMED</b>", table_cell),
        ],
        [
            Paragraph("<b>Automated Test Suite</b>", table_cell),
            Paragraph("21-step end-to-end integration test suite passes 100% (<code>node tests/dist/tests/test-e2e-workflow.js</code>).", table_cell),
            Paragraph("<b>100% PASS</b>", table_cell),
        ],
    ]
    t_eval = Table(eval_table, colWidths=[125, 272, 90])
    t_eval.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,0), SECONDARY_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, BORDER_LIGHT),
        ("INNERGRID", (0,0), (-1,-1), 0.5, BORDER_LIGHT),
        ("VALIGN", (0,0), (-1,-1), "MIDDLE"),
        ("TOPPADDING", (0,0), (-1,-1), 4),
        ("BOTTOMPADDING", (0,0), (-1,-1), 4),
        ("LEFTPADDING", (0,0), (-1,-1), 6),
        ("RIGHTPADDING", (0,0), (-1,-1), 6),
    ]))
    story.append(t_eval)
    story.append(Spacer(1, 8))

    closing_box = [
        [
            Paragraph(
                "<b>Conclusion:</b> BiteKeep delivers a complete, verified, voice-first solution tailored to Indian kitchens. "
                "By removing the typing barrier from grocery management and automating meal rescue plans, BiteKeep makes zero-waste living "
                "accessible, effortless, and financially rewarding for everyday households.",
                callout_text
            )
        ]
    ]
    t_closing = Table(closing_box, colWidths=[487])
    t_closing.setStyle(TableStyle([
        ("BACKGROUND", (0,0), (-1,-1), BG_LIGHT),
        ("BOX", (0,0), (-1,-1), 1, PRIMARY),
        ("VALIGN", (0,0), (-1,-1), "TOP"),
        ("TOPPADDING", (0,0), (-1,-1), 6),
        ("BOTTOMPADDING", (0,0), (-1,-1), 6),
        ("LEFTPADDING", (0,0), (-1,-1), 9),
        ("RIGHTPADDING", (0,0), (-1,-1), 9),
    ]))
    story.append(t_closing)

    # Build document with NumberedCanvas
    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"Generated {filename} successfully.")

if __name__ == "__main__":
    build_pitch_deck()
