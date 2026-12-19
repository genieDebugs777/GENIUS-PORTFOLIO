
export interface ArchitectureNode {
    name: string
    detail: string
}

export interface CaseStudy {
    slug: string
    tagline: string
    role: string
    overview: string
    problem: string
    solution: string
    architecture: ArchitectureNode[]
    architectureNote?: string
    features: string[]
    challenges: string[]
    outcomes: string[]
    githubUrl?: string
    liveUrl?: string
}

export const caseStudies: Record<string, CaseStudy> = {
    'link-ride': {
        slug: 'link-ride',
        tagline: 'One journey. Multiple possibilities.',
        role: 'Group Technical Lead',

        overview:
            'Link Ride is an academic group project exploring a more connected public transport experience for South African commuters. The project progressed through research, system design, implementation and testing to produce a functional mobile prototype.',

        problem:
            'Public transport services often operate with fragmented route information and separate commuter experiences. Link Ride explored how different transport options could be brought together through a unified journey-planning platform.',

        solution:
            'A Flutter mobile application connected to a modular Spring Boot backend. The prototype supports journey planning, authentication, journey management, simulated payments, digital ticketing and disruption-related notifications.',

        architecture: [
            {
                name: 'Flutter / Dart',
                detail: 'Mobile presentation layer',
            },
            {
                name: 'Spring Boot / Java',
                detail: 'REST APIs and application services',
            },
            {
                name: 'PostgreSQL',
                detail: 'Persistent application data',
            },
            {
                name: 'RabbitMQ',
                detail: 'Asynchronous disruption events',
            },
        ],

        architectureNote:
            'The backend uses modular services within one Spring Boot application. PostgreSQL and RabbitMQ support different backend responsibilities. Transport-provider information is represented through controlled prototype data, not live operator integrations.',

        features: [
            'User registration and JWT authentication',
            'Multimodal journey planning and comparison',
            'Journey selection and management',
            'Simulated payments and digital tickets',
            'Disruption handling and in-app notifications',
            'Account settings and travel preferences',
        ],

        challenges: [
            'Coordinating frontend, backend and database integration.',
            'Managing configuration differences across development and testing environments.',
            'Balancing the proposed federated architecture against realistic prototype constraints.',
            'Refining application usability through testing and evaluation.',
        ],

        outcomes: [
            'Produced a functional Android prototype.',
            'Integrated mobile, backend and persistence workflows.',
            'Established a cloud-supported testing environment.',
            'Identified future requirements for live integrations, reliability and user experience.',
        ],

        // Repository access must be verified before publication.
    },

    'kasi2kasi-connect': {
        slug: 'kasi2kasi-connect',
        tagline: 'Local commerce. Digital possibilities.',
        role: 'Full-stack Developer',

        overview:
            'Kasi2Kasi Connect is an academic full-stack e-commerce project designed around the needs of South African informal traders. It explores a customer-to-customer marketplace supported by seller verification and administrative oversight.',

        problem:
            'Informal traders frequently depend on fragmented online channels for selling products. These channels may not provide integrated product management, trusted seller verification or structured order handling.',

        solution:
            'A PHP and MySQL-powered marketplace with customer-facing pages, buyer and seller workflows, product listings, orders, messaging and a role-based administration interface.',

        architecture: [
            {
                name: 'HTML / CSS / JavaScript',
                detail: 'Customer and administration interfaces',
            },
            {
                name: 'PHP',
                detail: 'Application logic and session handling',
            },
            {
                name: 'MySQL',
                detail: 'Users, products, orders and related data',
            },
        ],

        architectureNote:
            'The PHP application connects browser-based marketplace workflows with relational data storage. Role-based access controls distinguish buyer, seller and administrative operations.',

        features: [
            'Customer account management',
            'Seller product listings and stock management',
            'Product browsing, search and shopping cart',
            'Order management and seller messaging',
            'Seller verification workflows',
            'Role-based administration and content moderation',
        ],

        challenges: [
            'Designing separate workflows for customers, sellers and administrators.',
            'Connecting relational database models to application functionality.',
            'Managing access restrictions between user roles.',
            'Translating system models into a working web application.',
        ],

        outcomes: [
            'Developed a database-backed marketplace application.',
            'Implemented customer-facing and administrative interfaces.',
            'Documented the system with architectural models and implementation evidence.',
            'Demonstrated how software can address local commerce challenges.',
        ],
    },

    'tripbuddy': {
        slug: 'tripbuddy',
        tagline: 'Plan the journey. Keep the memories.',
        role: 'Android Application Developer',

        overview:
            'TripBuddy is an academic native Android development project designed to bring trip planning, budgeting and travel memories into one mobile experience.',

        problem:
            'Travel planning often requires users to manage destinations, activities, expenses and memories through different tools.',

        solution:
            'An Android application built using Java, combining travel planning, expense-related functionality and memory management through a mobile interface and local storage.',

        architecture: [
            {
                name: 'Android UI / Java',
                detail: 'Activities and user interactions',
            },
            {
                name: 'Application Logic',
                detail: 'Trip, budget and memory workflows',
            },
            {
                name: 'SQLite / SharedPreferences',
                detail: 'Local records and application preferences',
            },
        ],

        architectureNote:
            'The project uses a native Android architecture with local data management rather than a cloud-hosted backend.',

        features: [
            'Travel planning workflows',
            'Expense and budget management',
            'Travel memory records',
            'Mobile navigation and user interaction',
            'Local data and preference management',
        ],

        challenges: [
            'Organizing mobile application screens and navigation.',
            'Handling user input and local application state.',
            'Connecting the interface to stored travel information.',
        ],

        outcomes: [
            'Developed practical native Android application experience.',
            'Applied Java to mobile user-interface development.',
            'Explored local persistence and data-driven application workflows.',
        ],
    },

    'city-church-notifications': {
        slug: 'city-church-notifications',
        tagline: 'Connecting communities in real time.',
        role: 'Enterprise Java Developer',

        overview:
            'City Church Notification System is an academic enterprise Java web application demonstrating authentication, role-based announcement publishing and real-time communication between church leaders and members.',

        problem:
            'A community communication platform needs a way to manage registered users and deliver announcements to connected members without requiring repeated page refreshes.',

        solution:
            'A Java EE application combining Servlets, session management, JAX-RS, JMS and WebSockets to support account operations and real-time notification delivery.',

        architecture: [
            {
                name: 'HTML / JSP',
                detail: 'Web interface and user interactions',
            },
            {
                name: 'Java EE / Servlets',
                detail: 'Authentication and HTTP sessions',
            },
            {
                name: 'JAX-RS / JMS',
                detail: 'Announcement handling and messaging',
            },
            {
                name: 'WebSockets',
                detail: 'Real-time updates to connected clients',
            },
        ],

        architectureNote:
            'The academic prototype ran in a GlassFish environment. User data was stored in memory rather than a persistent database, and production-grade credential security was not implemented.',

        features: [
            'User registration and login',
            'HTTP session management',
            'Church leader announcement permissions',
            'JMS-based message handling',
            'WebSocket notification broadcasting',
        ],

        challenges: [
            'Connecting HTTP-based workflows with real-time communication.',
            'Managing shared state in an enterprise Java environment.',
            'Separating announcement processing from notification delivery.',
        ],

        outcomes: [
            'Implemented an academic Java EE notification workflow.',
            'Explored asynchronous enterprise messaging.',
            'Demonstrated live updates to connected clients.',
            'Identified the need for persistent storage and stronger production security.',
        ],
    },


    'insurance-management': {
        slug: 'insurance-management',
        tagline: 'Managing information with structure.',
        role: 'Java Application Developer',

        overview:
            'An academic JavaFX desktop application focused on customer and insurance policy management, form validation and relational database integration.',

        problem:
            'Insurance records require accurate data entry, reliable retrieval and consistent handling of customer and policy information.',

        solution:
            'A JavaFX application connecting data-entry interfaces with a MySQL database through dedicated data access classes.',

        architecture: [
            {
                name: 'JavaFX',
                detail: 'Desktop forms and data tables',
            },
            {
                name: 'Java Application Logic',
                detail: 'Validation and policy operations',
            },
            {
                name: 'DAO / JDBC',
                detail: 'Database access layer',
            },
            {
                name: 'MySQL',
                detail: 'Customer and policy records',
            },
        ],

        architectureNote:
            'The application uses a layered desktop architecture. The academic version did not include complete policy editing or user authentication.',

        features: [
            'Customer and policy information entry',
            'Input validation and error feedback',
            'Database-backed record retrieval',
            'JavaFX TableView data presentation',
            'Insurance premium-related calculations',
        ],

        challenges: [
            'Connecting desktop interfaces to persistent storage.',
            'Separating database operations from UI logic.',
            'Maintaining consistent data validation.',
        ],

        outcomes: [
            'Built a database-integrated Java desktop prototype.',
            'Applied DAO-based software organization.',
            'Strengthened JavaFX, JDBC and relational database skills.',
        ],
    },

    'stellarpay-threat-modelling': {
        slug: 'stellarpay-threat-modelling',
        tagline: 'Security begins with understanding risk.',
        role: 'Security Analyst / Threat Modelling',

        overview:
            'A cybersecurity assessment applying STRIDE and OWASP Threat Dragon to model security risks in a hypothetical digital banking environment.',

        problem:
            'Financial applications handle sensitive information across different services, users and trust boundaries. Security risks need to be identified before they are exploited.',

        solution:
            'A structured threat model using PayPal as a proxy for the proposed StellarPay environment, with system, client-focused and administration-focused analyses.',

        architecture: [
            {
                name: 'Client & Administration',
                detail: 'User and privileged interactions',
            },
            {
                name: 'Application & API Layer',
                detail: 'Services and authentication flows',
            },
            {
                name: 'Data & Audit Systems',
                detail: 'Sensitive records and activity logging',
            },
            {
                name: 'External Services',
                detail: 'Third-party integration boundaries',
            },
        ],

        architectureNote:
            'This is a conceptual security model, not a deployed banking system. Mitigations were documented in the threat model; they should not be interpreted as production controls that were implemented and tested.',

        features: [
            'Data-flow and trust-boundary modelling',
            'STRIDE threat identification',
            'Client and administration threat analysis',
            'Risk classification and mitigation proposals',
            'Threat model refinement using OWASP Threat Dragon',
        ],

        challenges: [
            'Mapping a complex financial environment into understandable security zones.',
            'Distinguishing risks affecting users and administrators.',
            'Prioritizing practical mitigations against identified threats.',
        ],

        outcomes: [
            'Produced structured threat models and security analysis.',
            'Developed experience with threat identification methodologies.',
            'Explored security-by-design principles and risk evaluation.',
        ],
    },

    'modise-cultural-facility': {
        slug: 'modise-cultural-facility',
        tagline: 'Understanding data and its relationships.',
        role: 'Database Developer',

        overview:
            'An academic database engineering project modelling cultural facilities, administrative regions, rooms and activities through relational and graph database approaches.',

        problem:
            'Cultural facility information spans multiple connected entities, requiring structured storage, reliable relationships and useful analytical queries.',

        solution:
            'A relational database implementation using Oracle SQL and PL/SQL, complemented by a graph-based model developed with Neo4j.',

        architecture: [
            {
                name: 'Oracle SQL',
                detail: 'Relational schema and records',
            },
            {
                name: 'PL/SQL',
                detail: 'Procedures and database logic',
            },
            {
                name: 'Neo4j',
                detail: 'Graph nodes and relationships',
            },
            {
                name: 'Cypher',
                detail: 'Graph queries and data exploration',
            },
        ],

        architectureNote:
            'Oracle and Neo4j represent complementary approaches to the academic data model; they should not be presented as a live synchronized production architecture.',

        features: [
            'Relational schema and table creation',
            'Sequences and sample data insertion',
            'Stored procedures and analytical queries',
            'Graph-based facility relationships',
            'Cypher queries and relationship exploration',
        ],

        challenges: [
            'Maintaining meaningful relationships in a relational schema.',
            'Implementing database procedures for analytical requirements.',
            'Translating relational concepts into graph structures.',
        ],

        outcomes: [
            'Created relational and graph database implementations.',
            'Practised SQL, PL/SQL and Cypher.',
            'Compared different approaches to modelling connected data.',
        ],
    },

    'technova-server-infrastructure': {
        slug: 'technova-server-infrastructure',
        tagline: 'Infrastructure that supports reliable systems.',
        role: 'Systems Administration',

        overview:
            'A virtualized Windows Server 2019 infrastructure project exploring organizational network services, centralized administration and infrastructure security.',

        problem:
            'An organization requires centralized identity management, shared services, network configuration and administrative controls.',

        solution:
            'A Windows Server laboratory environment configured to demonstrate directory services, network roles, group policies and infrastructure administration.',

        architecture: [
            {
                name: 'VirtualBox',
                detail: 'Virtual infrastructure environment',
            },
            {
                name: 'Windows Server 2019',
                detail: 'Central server operating system',
            },
            {
                name: 'AD DS / DNS / DHCP',
                detail: 'Identity and network services',
            },
            {
                name: 'Group Policy & Security',
                detail: 'Administrative controls and configuration',
            },
        ],

        architectureNote:
            'This is an academic virtual infrastructure laboratory rather than a production corporate deployment.',

        features: [
            'Windows Server role installation and configuration',
            'Active Directory users, groups and organizational units',
            'DNS and DHCP service configuration',
            'Group Policy administration',
            'File sharing and infrastructure security configuration',
        ],

        challenges: [
            'Coordinating dependent server roles.',
            'Managing directory and network configurations.',
            'Applying consistent administrative and security policies.',
        ],

        outcomes: [
            'Configured a virtual Windows Server environment.',
            'Gained practical exposure to centralized infrastructure management.',
            'Developed understanding of Windows network administration.',
        ],
    },

    'busybugs-network-security': {
        slug: 'busybugs-network-security',
        tagline: 'Designing boundaries. Enabling connectivity.',
        role: 'Network Design Team Member',

        overview:
            'An academic group networking project exploring how a growing organization could separate departmental networks and protect its staging environment.',

        problem:
            'An expanding organization needs structured IP addressing, departmental isolation, controlled access to staging resources and reliable routing between permitted networks.',

        solution:
            'A segmented network design incorporating VLANs, IP subnetting, routing, DHCP, DNS and access-control considerations.',

        architecture: [
            {
                name: 'Departmental Networks',
                detail: 'Development, product and testing teams',
            },
            {
                name: 'VLANs & Subnets',
                detail: 'Logical traffic separation',
            },
            {
                name: 'Routing Infrastructure',
                detail: 'Connectivity between permitted networks',
            },
            {
                name: 'Staging & Shared Services',
                detail: 'Restricted systems and service access',
            },
        ],

        architectureNote:
            'The diagram summarizes the group network design. It is not a verified diagram of a deployed corporate network.',

        features: [
            'Departmental subnet planning',
            'VLAN separation and network segmentation',
            'Routing and trunking design',
            'DHCP and DNS service considerations',
            'Access-control and staging isolation strategies',
        ],

        challenges: [
            'Balancing network accessibility with isolation.',
            'Organizing IP addressing across multiple departments.',
            'Defining appropriate boundaries for staging services.',
        ],

        outcomes: [
            'Produced a structured network design for the scenario.',
            'Applied subnetting and segmentation principles.',
            'Explored network access control and infrastructure planning.',
        ],
    },

    'database-mesh-research': {
        slug: 'database-mesh-research',
        tagline: 'Exploring the architecture of distributed state.',
        role: 'Researcher / Architecture Design',

        overview:
            'An academic literature review and conceptual architecture proposal investigating Database Mesh ideas for distributed state management in event-driven microservices.',

        problem:
            'Distributed applications face challenges involving consistency, data ownership, governance and coordination across services and databases.',

        solution:
            'A research-based conceptual architecture combining decentralized ownership principles, domain boundaries, event-driven communication and governance considerations.',

        architecture: [
            {
                name: 'Domain-Oriented Services',
                detail: 'Separated service responsibilities',
            },
            {
                name: 'Decentralized Data Ownership',
                detail: 'Domain-managed data',
            },
            {
                name: 'Event-Driven Coordination',
                detail: 'Asynchronous state communication concepts',
            },
            {
                name: 'Governance & Consistency',
                detail: 'Cross-domain architectural concerns',
            },
        ],

        architectureNote:
            'This architecture was proposed through literature analysis. It was not implemented, benchmarked or validated in a production system.',

        features: [
            'Review of academic research literature',
            'Analysis of decentralized data management',
            'Study of distributed state consistency challenges',
            'Conceptual architecture development',
            'Evaluation of research gaps and limitations',
        ],

        challenges: [
            'Reconciling different architectural approaches from existing literature.',
            'Understanding trade-offs between autonomy and consistency.',
            'Separating conceptual benefits from empirically demonstrated outcomes.',
        ],

        outcomes: [
            'Produced a conceptual Database Mesh architecture.',
            'Strengthened distributed systems research skills.',
            'Identified opportunities for future implementation and evaluation.',
        ],
    },

    'smart-university-laboratory': {
        slug: 'smart-university-laboratory',
        tagline: 'An environment that responds intelligently.',
        role: 'IoT Network Designer',

        overview:
            'An academic smart laboratory simulation exploring connected monitoring devices, environmental automation, access control and network communication.',

        problem:
            'A laboratory environment may require coordinated access management, environmental monitoring and automated responses to safety-related events.',

        solution:
            'A Cisco Packet Tracer simulation connecting IoT devices, network infrastructure and condition-based automation rules.',

        architecture: [
            {
                name: 'Network Infrastructure',
                detail: 'Router, switch and wireless access',
            },
            {
                name: 'IoT Sensors',
                detail: 'Environmental and security monitoring',
            },
            {
                name: 'Control Rules',
                detail: 'Condition-based automation',
            },
            {
                name: 'IoT Actuators',
                detail: 'Doors, lights, alarms and environment controls',
            },
        ],

        architectureNote:
            'The project is a Packet Tracer simulation. It demonstrates simulated device communication and automation rather than a physically installed smart laboratory.',

        features: [
            'RFID-based access-control simulation',
            'Motion-triggered security responses',
            'Smoke and fire-related automation',
            'CO and CO2 monitoring responses',
            'Humidity and environmental monitoring',
            'IoT communication and recovery-rule testing',
        ],

        challenges: [
            'Integrating devices with different network capabilities.',
            'Coordinating multiple sensor-triggered responses.',
            'Testing alerts and recovery conditions consistently.',
        ],

        outcomes: [
            'Developed a connected IoT laboratory simulation.',
            'Tested environmental and security automation workflows.',
            'Applied networking and IoT troubleshooting techniques.',
        ],
    },

}
