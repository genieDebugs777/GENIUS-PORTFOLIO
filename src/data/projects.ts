
export type ProjectType =
    | 'application'
    | 'security'
    | 'infrastructure'
    | 'database'
    | 'research'

export type ProjectStatus =
    | 'prototype'
    | 'completed'
    | 'research'

export interface Project {
    id: number
    slug: string
    title: string
    category: string
    description: string
    technologies: string[]
    image?: string

    featured: boolean
    featuredOrder?: number

    year: number
    type: ProjectType
    status: ProjectStatus
    origin: 'academic' | 'personal'
    collaborative: boolean

    githubUrl?: string
    liveUrl?: string
}

export const projects: Project[] = [
    // =====================================
    // FEATURED HOMEPAGE PROJECTS
    // =====================================

    {
        id: 1,
        slug: 'link-ride',
        title: 'Link Ride',
        category: 'Mobile & Backend Engineering',
        description:
            'A multimodal transport planning prototype exploring how formal and informal transport services can be connected through integrated journey planning and supporting commuter services.',
        technologies: [
            'Flutter',
            'Dart',
            'Java',
            'Spring Boot',
            'PostgreSQL',
            'RabbitMQ',
        ],
        featured: true,
        featuredOrder: 1,
        year: 2026,
        type: 'application',
        status: 'prototype',
        origin: 'academic',
        collaborative: true,
    },

    {
        id: 2,
        slug: 'kasi2kasi-connect',
        title: 'Kasi2Kasi Connect',
        category: 'Full-stack Web Development',
        description:
            'A customer-to-customer e-commerce platform designed for informal traders, featuring product management, buyer and seller interactions, verification workflows and role-based administration.',
        technologies: [
            'PHP',
            'MySQL',
            'HTML',
            'CSS',
            'JavaScript',
            'Bootstrap',
        ],
        featured: true,
        featuredOrder: 2,
        year: 2026,
        type: 'application',
        status: 'completed',
        origin: 'academic',
        collaborative: false,
    },

    {
        id: 3,
        slug: 'tripbuddy',
        title: 'TripBuddy',
        category: 'Native Android Development',
        description:
            'An Android travel application bringing together trip planning, budget management, expense tracking and personal travel memories.',
        technologies: [
            'Java',
            'Android Studio',
            'SQLite',
            'SharedPreferences',
        ],
        featured: true,
        featuredOrder: 3,
        year: 2025,
        type: 'application',
        status: 'prototype',
        origin: 'academic',
        collaborative: false,
    },

    {
        id: 4,
        slug: 'city-church-notifications',
        title: 'City Church Notification System',
        category: 'Enterprise Java & Real-time Systems',
        description:
            'An enterprise Java application exploring user authentication, HTTP session management, WebSocket-based messaging and Java Message Service integration.',
        technologies: [
            'Java EE',
            'WebSockets',
            'JMS',
            'HTML',
        ],
        featured: true,
        featuredOrder: 4,
        year: 2026,
        type: 'application',
        status: 'completed',
        origin: 'academic',
        collaborative: false,
    },

    // =====================================
    // ADDITIONAL ACADEMIC PROJECTS
    // =====================================

    {
        id: 5,
        slug: 'insurance-management',
        title: 'Insurance Management System',
        category: 'Desktop Application Development',
        description:
            'A JavaFX desktop application integrating customer and insurance policy management with form validation, premium calculations and MySQL persistence.',
        technologies: [
            'Java',
            'JavaFX',
            'MySQL',
            'JDBC',
        ],
        featured: false,
        year: 2025,
        type: 'application',
        status: 'prototype',
        origin: 'academic',
        collaborative: false,
    },

    {
        id: 6,
        slug: 'stellarpay-threat-modelling',
        title: 'StellarPay Threat Modelling',
        category: 'Cybersecurity & Threat Analysis',
        description:
            'A security engineering exercise applying STRIDE threat modelling to evaluate system risks, trust boundaries and possible mitigation strategies.',
        technologies: [
            'STRIDE',
            'OWASP Threat Dragon',
            'Threat Modelling',
        ],
        featured: false,
        year: 2025,
        type: 'security',
        status: 'completed',
        origin: 'academic',
        collaborative: false,
    },

    {
        id: 7,
        slug: 'modise-cultural-facility',
        title: 'Modise Cultural Facility System',
        category: 'Database Engineering',
        description:
            'A database engineering project exploring relational and graph-based data modelling through Oracle SQL, PL/SQL and Neo4j.',
        technologies: [
            'Oracle SQL',
            'PL/SQL',
            'Neo4j',
            'Cypher',
        ],
        featured: false,
        year: 2025,
        type: 'database',
        status: 'completed',
        origin: 'academic',
        collaborative: false,
    },

    {
        id: 8,
        slug: 'technova-server-infrastructure',
        title: 'TechNova Server Infrastructure',
        category: 'Systems & Infrastructure',
        description:
            'A virtualized Windows Server administration project involving directory services, network configuration, group policies and infrastructure security.',
        technologies: [
            'Windows Server',
            'Active Directory',
            'DNS',
            'DHCP',
            'VirtualBox',
        ],
        featured: false,
        year: 2025,
        type: 'infrastructure',
        status: 'completed',
        origin: 'academic',
        collaborative: false,
    },

    {
        id: 9,
        slug: 'busybugs-network-security',
        title: 'BusyBugs Network Security',
        category: 'Network Security Analysis',
        description:
            'A cybersecurity assessment investigating network vulnerabilities, unauthorized access risks and defensive network security strategies.',
        technologies: [
            'Network Security',
            'Access Control',
            'Network Segmentation',
        ],
        featured: false,
        year: 2025,
        type: 'security',
        status: 'completed',
        origin: 'academic',
        collaborative: false,
    },

    {
        id: 10,
        slug: 'database-mesh-research',
        title: 'Database Mesh Research',
        category: 'Distributed Systems Research',
        description:
            'A research and conceptual architecture study examining database mesh approaches to distributed state management in microservices.',
        technologies: [
            'Distributed Systems',
            'Microservices',
            'Database Architecture',
        ],
        featured: false,
        year: 2026,
        type: 'research',
        status: 'research',
        origin: 'academic',
        collaborative: false,
    },

    {
        id: 11,
        slug: 'smart-university-laboratory',
        title: 'Smart University Laboratory',
        category: 'IoT & Network Engineering',
        description:
            'A simulated smart laboratory integrating IoT monitoring, automated environmental responses, access control and network communication.',
        technologies: [
            'Cisco Packet Tracer',
            'IoT',
            'Networking',
            'Access Control',
        ],
        featured: false,
        year: 2026,
        type: 'infrastructure',
        status: 'prototype',
        origin: 'academic',
        collaborative: false,
    },
]

// =====================================
// REUSABLE PROJECT SELECTORS
// =====================================

export const featuredProjects = projects
    .filter(project => project.featured)
    .sort(
        (a, b) =>
            (a.featuredOrder ?? 999) -
            (b.featuredOrder ?? 999)
    )

export const allProjects = [...projects].sort(
    (a, b) => b.year - a.year
)

export const academicProjects = projects.filter(
    project => project.origin === 'academic'
)

export const personalProjects = projects.filter(
    project => project.origin === 'personal'
)
