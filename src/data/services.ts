
export interface Service {
    id: number
    slug: string
    number: string
    title: string
    subtitle: string
    description: string
    examples: string[]
    technologies: string[]
}

export const services: Service[] = [
    {
        id: 1,
        slug: 'web-development',
        number: '01',
        title: 'Website Development',
        subtitle: 'A professional presence online',
        description:
            'Modern, responsive websites designed to help individuals and businesses communicate their identity, showcase their offerings and connect with their audiences.',
        examples: [
            'Professional portfolio websites',
            'Business websites and landing pages',
            'Responsive web interfaces',
            'Website improvements and redesigns',
        ],
        technologies: [
            'HTML',
            'CSS',
            'JavaScript',
            'React',
        ],
    },
    {
        id: 2,
        slug: 'management-systems',
        number: '02',
        title: 'Management Systems',
        subtitle: 'Simplifying everyday operations',
        description:
            'Software tools designed around the everyday needs of a business, helping organize records, manage information and improve administrative workflows.',
        examples: [
            'Customer and client management',
            'Inventory and record tracking',
            'Booking and appointment workflows',
            'Administrative dashboards',
        ],
        technologies: [
            'Java',
            'JavaFX',
            'PHP',
            'MySQL',
        ],
    },
    {
        id: 3,
        slug: 'database-solutions',
        number: '03',
        title: 'Database Solutions',
        subtitle: 'Giving information structure',
        description:
            'Database design and integration for applications that require organized, reliable and accessible information.',
        examples: [
            'Relational database design',
            'Database integration',
            'SQL queries and reporting',
            'Data model improvements',
        ],
        technologies: [
            'MySQL',
            'PostgreSQL',
            'SQL',
            'Oracle',
        ],
    },
    {
        id: 4,
        slug: 'custom-software',
        number: '04',
        title: 'Custom Software Development',
        subtitle: 'Solutions shaped around the problem',
        description:
            'Small-scale custom software applications and prototypes developed around specific requirements, with an emphasis on maintainability and practical functionality.',
        examples: [
            'Custom web applications',
            'Application prototypes',
            'REST API development',
            'Application feature development',
        ],
        technologies: [
            'Java',
            'Spring Boot',
            'React',
            'TypeScript',
        ],
    },
]
