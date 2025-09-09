# Gabbai CRM - Data Flow Architecture
*Visual representation of system data flows and architecture*

## System Architecture Overview

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
        Mobile[Mobile Browser]
    end
    
    subgraph "Vercel Edge Network"
        CDN[CDN/Edge Cache]
        NextJS[Next.js App<br/>App Router]
    end
    
    subgraph "API Layer"
        API[API Routes<br/>/api/*]
        MW[Middleware<br/>Auth/Validation]
    end
    
    subgraph "Data Layer"
        Drizzle[Drizzle ORM]
        Supabase[(Supabase<br/>PostgreSQL)]
    end
    
    subgraph "External Services"
        HebCal[HebCal API]
        Stripe[Stripe Payments]
        Email[Email Service]
        QB[QuickBooks]
    end
    
    Browser --> CDN
    Mobile --> CDN
    CDN --> NextJS
    NextJS --> API
    API --> MW
    MW --> Drizzle
    Drizzle --> Supabase
    API --> HebCal
    API --> Stripe
    API --> Email
    API --> QB
```

---

## Data Flow Patterns

### 1. Family Creation Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Family Form
    participant API as POST /api/families
    participant Val as Validation
    participant DB as Database
    participant Res as Response
    
    User->>UI: Fill form data
    UI->>UI: Client validation
    UI->>API: Submit family data
    API->>Val: Validate input
    Val->>Val: Auto-append "Family"
    Val->>DB: Insert via Drizzle
    DB->>DB: Generate ID
    DB->>Res: Return new family
    Res->>UI: Success response
    UI->>UI: Redirect to family page
    UI->>User: Show success message
```

### 2. Member Addition Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Member Form
    participant API as POST /api/members
    participant Val as Validation
    participant FK as Foreign Key Check
    participant DB as Database
    
    User->>UI: Enter member details
    UI->>UI: Hebrew RTL handling
    UI->>API: Submit with familyId
    API->>Val: Validate fields
    Val->>FK: Verify family exists
    FK->>DB: Check families table
    DB->>FK: Family confirmed
    FK->>DB: Insert member
    DB->>API: Return member
    API->>UI: Success + member data
    UI->>User: Show in family list
```

### 3. Search Flow

```mermaid
flowchart LR
    subgraph "Client"
        Search[Search Input]
        Debounce[Debounce 300ms]
    end
    
    subgraph "API"
        Route[GET /api/search]
        Query[Query Builder]
    end
    
    subgraph "Database"
        FamQ[Families Query]
        MemQ[Members Query]
        Index[Use Indexes]
    end
    
    subgraph "Response"
        Merge[Merge Results]
        Format[Format Response]
    end
    
    Search --> Debounce
    Debounce --> Route
    Route --> Query
    Query --> FamQ
    Query --> MemQ
    FamQ --> Index
    MemQ --> Index
    Index --> Merge
    Merge --> Format
    Format --> Search
```

---

## Database Query Patterns

### Family List with Member Count

```mermaid
graph TD
    Request[GET /families] --> Query[Select Query]
    Query --> Join[LEFT JOIN members]
    Join --> Group[GROUP BY family.id]
    Group --> Count[COUNT members]
    Count --> Result[Families + counts]
    
    style Request fill:#e1f5fe
    style Result fill:#c8e6c9
```

### Family Detail with Members

```mermaid
graph TD
    Request[GET /families/:id] --> FamQuery[Select Family]
    Request --> MemQuery[Select Members]
    FamQuery --> FamData[Family Data]
    MemQuery --> MemData[Members Array]
    FamData --> Combine[Combine Results]
    MemData --> Combine
    Combine --> Response[Family + Members]
    
    style Request fill:#e1f5fe
    style Response fill:#c8e6c9
```

---

## CSV Import Flow

```mermaid
flowchart TD
    Start[CSV File Upload] --> Parse[PapaParse CSV]
    Parse --> Validate[Validate Headers]
    Validate --> Check{Headers Valid?}
    Check -->|No| Error[Return Error]
    Check -->|Yes| Transform[Transform Data]
    Transform --> Loop[For Each Row]
    Loop --> Process[Process Row]
    Process --> AutoFix[Auto-append 'Family']
    AutoFix --> Insert[Batch Insert]
    Insert --> More{More Rows?}
    More -->|Yes| Loop
    More -->|No| Summary[Import Summary]
    Summary --> End[Return Results]
    
    style Start fill:#e1f5fe
    style End fill:#c8e6c9
    style Error fill:#ffcdd2
```

---

## Authentication Flow (Future)

```mermaid
sequenceDiagram
    participant User
    participant App
    participant Auth as Auth Provider
    participant JWT
    participant API
    participant DB
    
    User->>App: Login request
    App->>Auth: Authenticate
    Auth->>Auth: Verify credentials
    Auth->>JWT: Generate token
    JWT->>App: Return JWT
    App->>App: Store in cookie
    User->>API: Request with JWT
    API->>JWT: Verify token
    JWT->>API: Token valid
    API->>DB: Authorized query
    DB->>API: Return data
    API->>User: Protected resource
```

---

## Hebrew Calendar Integration (Phase 2)

```mermaid
flowchart LR
    subgraph "Yahrzeit Calculation"
        Death[Death Date] --> Convert[Convert to Hebrew]
        Convert --> HebCal[HebCal API]
        HebCal --> Hebrew[Hebrew Date]
        Hebrew --> Annual[Calculate Annual]
        Annual --> Next[Next Observance]
    end
    
    subgraph "Notification System"
        Next --> Check[Daily Check]
        Check --> Due{Due Soon?}
        Due -->|Yes| Queue[Queue Email]
        Due -->|No| Skip[Skip]
        Queue --> Send[Send Notification]
    end
```

---

## Financial Data Flow (Phase 3)

```mermaid
graph TB
    subgraph "Donation Entry"
        Form[Donation Form]
        Stripe[Stripe Payment]
        Manual[Manual Entry]
    end
    
    subgraph "Processing"
        API[Donation API]
        Val[Validation]
        DB[(Database)]
    end
    
    subgraph "Integration"
        Receipt[Generate Receipt]
        QB[QuickBooks Sync]
        Email[Email Receipt]
    end
    
    Form --> API
    Stripe --> API
    Manual --> API
    API --> Val
    Val --> DB
    DB --> Receipt
    DB --> QB
    Receipt --> Email
    
    style Form fill:#e1f5fe
    style DB fill:#fff9c4
    style Email fill:#c8e6c9
```

---

## State Management

### Client-Side State

```mermaid
graph TD
    subgraph "React Components"
        Page[Page Component]
        Form[Form State]
        List[List State]
    end
    
    subgraph "React Hook Form"
        RHF[Form Data]
        Val[Validation]
        Err[Error State]
    end
    
    subgraph "Server State"
        Fresh[Fresh Data]
        Cache[Cache]
    end
    
    Page --> Form
    Page --> List
    Form --> RHF
    RHF --> Val
    Val --> Err
    List --> Fresh
    Fresh --> Cache
```

### Server Components Data Flow

```mermaid
flowchart TD
    Req[Request] --> SC[Server Component]
    SC --> Fetch[Async Data Fetch]
    Fetch --> DB[(Database)]
    DB --> Data[Data]
    Data --> RSC[React Server Component]
    RSC --> Stream[Stream to Client]
    Stream --> Hydrate[Hydrate on Client]
    Hydrate --> UI[Interactive UI]
    
    style Req fill:#e1f5fe
    style UI fill:#c8e6c9
```

---

## Error Handling Flow

```mermaid
flowchart TD
    Action[User Action] --> Try[Try Operation]
    Try --> API[API Call]
    API --> Check{Success?}
    Check -->|Yes| Success[Update UI]
    Check -->|No| Error[Catch Error]
    Error --> Type{Error Type?}
    Type -->|Validation| ValErr[Show Field Errors]
    Type -->|Network| NetErr[Show Retry]
    Type -->|Server| ServErr[Show Message]
    Type -->|Unknown| UnkErr[Generic Error]
    
    ValErr --> Log[Log to Sentry]
    NetErr --> Log
    ServErr --> Log
    UnkErr --> Log
    
    style Success fill:#c8e6c9
    style Log fill:#ffcdd2
```

---

## Performance Optimization Flow

```mermaid
graph LR
    subgraph "Build Time"
        Code[Source Code]
        Build[Next.js Build]
        Optimize[Optimization]
        Bundle[Bundles]
    end
    
    subgraph "Request Time"
        CDN[CDN Cache]
        Edge[Edge Function]
        SSG[Static Pages]
        SSR[Server Render]
    end
    
    subgraph "Runtime"
        Lazy[Lazy Loading]
        Split[Code Splitting]
        Cache[Data Cache]
    end
    
    Code --> Build
    Build --> Optimize
    Optimize --> Bundle
    Bundle --> CDN
    CDN --> Edge
    Edge --> SSG
    Edge --> SSR
    SSG --> Lazy
    SSR --> Split
    Split --> Cache
```

---

## Data Migration Flow

```mermaid
flowchart TD
    Source[Source Data<br/>Excel/ShulCloud] --> Export[Export to CSV]
    Export --> Clean[Data Cleaning]
    Clean --> Map[Field Mapping]
    Map --> Transform[Transform]
    Transform --> Validate[Validate]
    Validate --> Check{Valid?}
    Check -->|No| Fix[Fix Issues]
    Fix --> Validate
    Check -->|Yes| Import[Batch Import]
    Import --> Verify[Verify Import]
    Verify --> Report[Migration Report]
    
    style Source fill:#e1f5fe
    style Report fill:#c8e6c9
```

---

## Caching Strategy

```mermaid
graph TD
    subgraph "Cache Layers"
        Browser[Browser Cache]
        CDN[CDN Cache]
        App[App Cache]
        DB[DB Query Cache]
    end
    
    subgraph "Cache Keys"
        Static[Static Assets<br/>1 year]
        API[API Responses<br/>5 min]
        List[List Data<br/>1 min]
        Detail[Detail Data<br/>30 sec]
    end
    
    Browser --> Static
    CDN --> API
    App --> List
    DB --> Detail
    
    style Static fill:#c8e6c9
    style API fill:#fff9c4
    style List fill:#ffecb3
    style Detail fill:#ffe0b2
```

---

## Security Data Flow

```mermaid
flowchart LR
    subgraph "Input"
        User[User Input]
        File[File Upload]
    end
    
    subgraph "Validation"
        Sanitize[Sanitize]
        Validate[Validate]
        Escape[Escape]
    end
    
    subgraph "Processing"
        Auth[Authorize]
        Process[Process]
        Audit[Audit Log]
    end
    
    subgraph "Output"
        Encode[Encode]
        Response[Response]
    end
    
    User --> Sanitize
    File --> Validate
    Sanitize --> Escape
    Validate --> Escape
    Escape --> Auth
    Auth --> Process
    Process --> Audit
    Process --> Encode
    Encode --> Response
    
    style User fill:#ffcdd2
    style Response fill:#c8e6c9
```

---

## Monitoring & Logging Flow

```mermaid
graph TB
    subgraph "Application"
        App[Next.js App]
        API[API Routes]
        DB[Database]
    end
    
    subgraph "Monitoring"
        Metrics[Vercel Analytics]
        Errors[Sentry]
        Uptime[UptimeRobot]
        Perf[Web Vitals]
    end
    
    subgraph "Alerts"
        Email[Email Alerts]
        Slack[Slack]
        Dashboard[Dashboard]
    end
    
    App --> Metrics
    API --> Errors
    DB --> Uptime
    App --> Perf
    
    Metrics --> Dashboard
    Errors --> Email
    Errors --> Slack
    Uptime --> Email
    Perf --> Dashboard
```

---

## Backup & Recovery Flow

```mermaid
flowchart TD
    Live[Live Database] --> Schedule{Backup Schedule}
    Schedule -->|Daily| Daily[Daily Backup]
    Schedule -->|Weekly| Weekly[Weekly Backup]
    Schedule -->|Monthly| Monthly[Monthly Backup]
    
    Daily --> Store[Backup Storage]
    Weekly --> Store
    Monthly --> Store
    
    Store --> Retention{Retention Policy}
    Retention -->|30 days| Daily
    Retention -->|3 months| Weekly
    Retention -->|1 year| Monthly
    
    Disaster[Disaster Event] --> Restore[Restore Process]
    Store --> Restore
    Restore --> Verify[Verify Integrity]
    Verify --> Switch[Switch to Restored]
    Switch --> Live
    
    style Live fill:#c8e6c9
    style Disaster fill:#ffcdd2
    style Switch fill:#fff9c4
```

---

## Future Integration Points

```mermaid
graph TD
    subgraph "Gabbai CRM Core"
        Core[Core System]
    end
    
    subgraph "Phase 2"
        Hebrew[Hebrew Calendar]
        Yahrzeit[Yahrzeit System]
    end
    
    subgraph "Phase 3"
        Donations[Donations]
        QuickBooks[QuickBooks]
        Stripe[Stripe]
    end
    
    subgraph "Phase 4"
        Email[Email System]
        SMS[SMS]
        Events[Events]
    end
    
    Core --> Hebrew
    Hebrew --> Yahrzeit
    Core --> Donations
    Donations --> QuickBooks
    Donations --> Stripe
    Core --> Email
    Core --> SMS
    Core --> Events
    
    style Core fill:#4caf50
    style Hebrew fill:#e1f5fe
    style Donations fill:#fff9c4
    style Email fill:#ffecb3
```

---

*Last Updated: December 2024*
*Diagrams use Mermaid syntax - viewable in GitHub/GitLab*