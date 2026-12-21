export type ReadingStatus = 'pending' | 'reading' | 'finished'
export type Book = { id: number; title: string; author: string; phase: string; status: ReadingStatus; page: number; pages: number; started?: string; finished?: string; notes?: string }
export const initialBooks: Book[] = [
  { id: 1, title: 'Hábitos atómicos', author: 'James Clear', phase: 'Carácter y enfoque', status: 'finished', page: 320, pages: 320 },
  { id: 2, title: 'El ego es el enemigo', author: 'Ryan Holiday', phase: 'Carácter y enfoque', status: 'pending', page: 0, pages: 256 },
  { id: 3, title: 'Meditaciones', author: 'Marco Aurelio', phase: 'Carácter y enfoque', status: 'reading', page: 0, pages: 0 },
  { id: 4, title: 'Las 48 leyes del poder', author: 'Robert Greene', phase: 'Estrategia y poder', status: 'pending', page: 0, pages: 452 },
  { id: 5, title: 'El arte de la guerra', author: 'Sun Tzu', phase: 'Estrategia y poder', status: 'finished', page: 122, pages: 122 },
  { id: 6, title: 'El Príncipe', author: 'Nicolás Maquiavelo', phase: 'Estrategia y poder', status: 'pending', page: 0, pages: 0 },
  { id: 7, title: 'Cómo ganar amigos e influir sobre las personas', author: 'Dale Carnegie', phase: 'Influencia social', status: 'pending', page: 0, pages: 0 },
  { id: 8, title: 'Maestría', author: 'Robert Greene', phase: 'Influencia social', status: 'pending', page: 0, pages: 0 },
  { id: 9, title: 'El arte de la seducción', author: 'Robert Greene', phase: 'Influencia social', status: 'pending', page: 0, pages: 0 },
  { id: 10, title: 'La estrategia del océano azul', author: 'W. Chan Kim', phase: 'Visión empresarial', status: 'pending', page: 0, pages: 0 },
  { id: 11, title: 'El Club de las 5 de la Mañana', author: 'Robin Sharma', phase: 'Visión empresarial', status: 'finished', page: 390, pages: 390 },
  { id: 12, title: 'Sé el papá que ella necesita que seas', author: 'Dr. Kevin Leman', phase: 'Paternidad y familia', status: 'pending', page: 0, pages: 0 },
  { id: 13, title: 'Educar hijas fuertes en una sociedad líquida', author: 'Meg Meeker', phase: 'Paternidad y familia', status: 'pending', page: 0, pages: 0 },
  { id: 14, title: 'Padres fuertes, hijas felices', author: 'Meg Meeker', phase: 'Paternidad y familia', status: 'pending', page: 0, pages: 0 },
  { id: 15, title: 'El Bushido (El camino del samurái)', author: 'Inazo Nitobe', phase: 'Filosofía y ética', status: 'pending', page: 0, pages: 0 },
  { id: 16, title: 'Los 7 hábitos de la gente altamente efectiva', author: 'Stephen R. Covey', phase: 'Filosofía y ética', status: 'pending', page: 0, pages: 0 }
]
export const phases = ['Carácter y enfoque', 'Estrategia y poder', 'Influencia social', 'Visión empresarial', 'Paternidad y familia', 'Filosofía y ética']