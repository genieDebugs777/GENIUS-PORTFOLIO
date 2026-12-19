export interface JourneyMilestone {
  id: number
  period: string
  title: string
  subtitle: string
  description: string
  highlights: string[]
  image: string
  imageAlt: string
  future?: boolean
}

// Photographs are editorial illustrations of the journey, not personal photos.
// Save the matching Unsplash downloads under public/images/journey/.
export const journeyMilestones: JourneyMilestone[] = [
  {
    id: 1,
    period: '2024',
    title: 'The Foundation',
    subtitle: 'Where the journey began',
    description:
      'I began my BSc IT Software Engineering degree, developing my understanding of programming, computer systems and analytical problem-solving. This period established the academic and technical foundations for everything that followed.',
    highlights: [
      'Software Engineering foundations',
      'Programming and problem-solving',
      'Academic growth',
    ],
    image: '/images/journey/journey-2024-foundation.webp',
    imageAlt: 'Editorial photograph of a study space, representing academic foundations',
  },
  {
    id: 2,
    period: '2025',
    title: 'Learning Through Building',
    subtitle: 'Turning knowledge into experience',
    description:
      'My learning became increasingly practical. Through application development, database engineering, cybersecurity and infrastructure projects, I began understanding how individual technologies come together to solve problems.',
    highlights: [
      'Java and Android development',
      'Database engineering',
      'Cybersecurity and infrastructure',
    ],
    image: '/images/journey/journey-2025-building.webp',
    imageAlt: 'Editorial photograph of a software development workspace, representing hands-on learning',
  },
  {
    id: 3,
    period: '2026',
    title: 'Finding My Direction',
    subtitle: 'Building beyond the classroom',
    description:
      'As I approach the completion of my degree, my focus has expanded from completing academic projects to establishing my identity as a software engineer. I am developing my professional portfolio, exploring career opportunities and strengthening my interests in software, cloud and security engineering.',
    highlights: [
      'Final-year engineering projects',
      'Professional portfolio development',
      'Career and technical growth',
    ],
    image: '/images/journey/journey-2026-direction.webp',
    imageAlt: 'Editorial photograph of a professional workspace, representing career development',
  },
  {
    id: 4,
    period: 'BEYOND',
    title: 'The Future I Want to Build',
    subtitle: 'A journey without a final chapter',
    description:
      'I want to continue growing into an engineer who combines strong technical foundations with curiosity, adaptability and purpose. My goal is to build meaningful systems, collaborate with others and leave things better than I found them.',
    highlights: [
      'Software engineering',
      'Cloud and AI exploration',
      'Continuous learning',
    ],
    image: '/images/journey/journey-beyond.webp',
    imageAlt: 'Editorial landscape photograph of an open road or horizon, representing future possibilities',
    future: true,
  },
]
