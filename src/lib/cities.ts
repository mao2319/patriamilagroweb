import type { Locale } from "@/i18n/dictionaries";

// Textos de las páginas de ciudad (/ciudades/… y /en/cities/…). Solo se nombran
// lugares que de verdad están en el mapa de Unity (claves «zone.*» de Texts.cs y
// los LevelBogotaBuilder.*): si cambia un mapa, se cambia aquí.

interface CityText {
  /** Frase corta: descripción para buscadores y entrada de la página. */
  summary: string;
  about: string[];
  places: string[];
}

export interface City {
  /** El id de la misión en lib/missions.ts. */
  id: string;
  slug: string;
  name: string;
  text: Record<Locale, CityText>;
}

export const CITIES: City[] = [
  {
    id: "bogota",
    slug: "bogota",
    name: "Bogotá",
    text: {
      es: {
        summary: "Recorre el centro de Bogotá en 3D: la plaza, La Candelaria, Monserrate en teleférico y TransMilenio, mientras persigues sospechosos.",
        about: [
          "El mapa de Bogotá arranca en la plaza central, rodeada por el Capitolio Nacional, la Catedral Primada, el Palacio Liévano y el Palacio de Justicia. A varios edificios se entra: en el Capitolio hay sesión, en el Teatro Colón hay concierto y en la Casa de Nariño se recorre el pasillo de los presidentes.",
          "Desde la estación del oriente, junto a La Candelaria, el teleférico sube a Monserrate. Por la ciudad pasan el TransMilenio y el metro, y la Torre Colpatria tiene ascensor hasta el mirador.",
        ],
        places: ["Capitolio Nacional", "Catedral Primada", "Casa de Nariño", "Monserrate y su teleférico", "Chorro de Quevedo", "Museo del Oro", "Teatro Colón", "Planetario de Bogotá", "Torre Colpatria", "San Victorino", "Parque Simón Bolívar", "Salitre Mágico", "Estación de la Sabana", "Aeropuerto El Dorado"],
      },
      en: {
        summary: "Explore downtown Bogotá in 3D: the main square, La Candelaria, the Monserrate cable car and TransMilenio, while you chase suspects.",
        about: [
          "The Bogotá map starts in the main square, surrounded by the National Capitol, the Primate Cathedral, the Liévano Palace and the Palace of Justice. You can enter several buildings: Congress is in session at the Capitol, there is a concert at the Colón Theater, and the Casa de Nariño has its hall of presidents.",
          "From the eastern station, next to La Candelaria, the cable car climbs to Monserrate. TransMilenio and the metro run through the city, and an elevator takes you to the Colpatria Tower lookout.",
        ],
        places: ["National Capitol", "Primate Cathedral", "Casa de Nariño", "Monserrate and its cable car", "Chorro de Quevedo", "Gold Museum", "Colón Theater", "Bogotá Planetarium", "Colpatria Tower", "San Victorino", "Simón Bolívar Park", "Salitre Mágico", "Sabana train station", "El Dorado airport"],
      },
    },
  },
  {
    id: "medellin",
    slug: "medellin",
    name: "Medellín",
    text: {
      es: {
        summary: "Juega en Medellín: la Comuna 13 con sus escaleras eléctricas, el Metrocable, las esculturas de Botero, el río y la Piedra del Peñol.",
        about: [
          "En Medellín la persecución sube por las terrazas de la Comuna 13, con sus escaleras eléctricas y su mirador. En el centro están la plaza con esculturas de bronce, el Palacio de la Cultura de rayas blancas y negras y el metro elevado.",
          "Al Metrocable se puede subir, hasta un mirador en la montaña. De noche se prenden los alumbrados sobre el río y el Puente de la Madre Laura, y hacia el oriente quedan Rionegro y Guatapé, donde se sube la Piedra del Peñol por sus escaleras.",
        ],
        places: ["Comuna 13 y sus escaleras eléctricas", "Metro y Metrocable", "Plaza con esculturas de Botero", "Palacio de la Cultura", "Museo de Antioquia", "Pueblito Paisa", "Parque de las Luces", "Plaza de los Pies Descalzos", "Parque Explora", "Jardín Botánico", "Río Medellín y Puente de la Madre Laura", "Guatapé y la Piedra del Peñol", "Aeropuertos Olaya Herrera y de Rionegro"],
      },
      en: {
        summary: "Play in Medellín: Comuna 13 and its escalators, the Metrocable, the Botero sculptures, the river and El Peñol rock.",
        about: [
          "In Medellín the chase climbs the terraces of Comuna 13, with its escalators and lookout. Downtown you find the square with bronze sculptures, the black-and-white striped Palace of Culture and the elevated metro.",
          "You can ride the Metrocable up to a mountain lookout. At night the lights over the river and the Madre Laura Bridge turn on, and to the east lie Rionegro and Guatapé, where you climb the stairs of El Peñol rock.",
        ],
        places: ["Comuna 13 and its escalators", "Metro and Metrocable", "Square with Botero sculptures", "Palace of Culture", "Antioquia Museum", "Pueblito Paisa", "Park of Lights", "Barefoot Park", "Parque Explora", "Botanical Garden", "Medellín River and Madre Laura Bridge", "Guatapé and El Peñol rock", "Olaya Herrera and Rionegro airports"],
      },
    },
  },
  {
    id: "barranquilla",
    slug: "barranquilla",
    name: "Barranquilla",
    text: {
      es: {
        summary: "Persigue sospechosos por el Gran Malecón de Barranquilla, la Ventana al Mundo, la Aleta del Tiburón y las figuras del Carnaval.",
        about: [
          "El mapa de Barranquilla mira al río Magdalena: el Gran Malecón, la rueda de la fortuna, las letras gigantes, el Caimán del Río y las figuras del Carnaval, con barcos que pasan y el Puente Pumarejo al fondo.",
          "Hacia la ciudad están la Catedral Metropolitana, el antiguo Edificio de la Aduana, la Torre del Reloj del Paseo Bolívar y las casas de colores de Barrio Abajo. Hay azoteas en El Prado, el centro y la 72 donde se esconden los sospechosos.",
        ],
        places: ["Gran Malecón", "Rueda de la fortuna", "Ventana al Mundo", "Ventana de Campeones", "Aleta del Tiburón", "Caimán del Río", "Figuras del Carnaval y la Marimonda", "Museo del Caribe", "Edificio de la Aduana", "Catedral Metropolitana", "Teatro Amira de la Rosa", "Barrio Abajo", "Estadio Édgar Rentería", "Puerta de Oro"],
      },
      en: {
        summary: "Chase suspects along Barranquilla's Grand Boardwalk, the Window to the World, the Shark Fin and the Carnival figures.",
        about: [
          "The Barranquilla map faces the Magdalena River: the Grand Boardwalk, the Ferris wheel, the giant letters, the River Caiman and the Carnival figures, with passing boats and the Pumarejo Bridge in the background.",
          "Toward the city you find the Metropolitan Cathedral, the old Customs Building, the Paseo Bolívar clock tower and the colorful houses of Barrio Abajo. Suspects hide on rooftops in El Prado, downtown and on 72nd street.",
        ],
        places: ["Grand Boardwalk", "Ferris wheel", "Window to the World", "Champions Window", "Shark Fin", "River Caiman", "Carnival figures and the Marimonda", "Caribbean Museum", "Customs Building", "Metropolitan Cathedral", "Amira de la Rosa Theater", "Barrio Abajo", "Édgar Rentería stadium", "Puerta de Oro events center"],
      },
    },
  },
  {
    id: "cali",
    slug: "cali",
    name: "Cali",
    text: {
      es: {
        summary: "Sube en teleférico a Cristo Rey y persigue sospechosos por San Antonio, La Ermita, el Gato del Río y la Torre de Cali.",
        about: [
          "En Cali el cerro manda: un teleférico lleva al mirador de Cristo Rey, y en el paisaje se ven los Farallones y las Tres Cruces.",
          "Abajo, la persecución pasa por la Plaza de Caycedo y sus palmas, la Iglesia La Ermita, el Edificio Otero, el Gato del Río con sus gatas, el Parque del Perro y la colina de San Antonio.",
        ],
        places: ["Cristo Rey y su teleférico", "Plaza de Caycedo", "Iglesia La Ermita", "Catedral de San Pedro", "Edificio Otero", "Teatro Municipal", "Gato del Río", "Parque del Perro", "Colina de San Antonio", "Barrio Granada", "Torre de Cali"],
      },
      en: {
        summary: "Ride the cable car to Cristo Rey and chase suspects through San Antonio, La Ermita, the River Cat and the Cali Tower.",
        about: [
          "In Cali the hills rule: a cable car takes you to the Cristo Rey lookout, with the Farallones and the Three Crosses in the landscape.",
          "Down below, the chase runs through Caycedo Square and its palms, La Ermita church, the Otero Building, the River Cat and its cat statues, Dog Park and San Antonio hill.",
        ],
        places: ["Cristo Rey and its cable car", "Caycedo Square", "La Ermita church", "San Pedro Cathedral", "Otero Building", "Municipal Theater", "River Cat", "Dog Park", "San Antonio hill", "Granada neighborhood", "Cali Tower"],
      },
    },
  },
  {
    id: "cucuta",
    slug: "cucuta",
    name: "Cúcuta",
    text: {
      es: {
        summary: "Juega en Cúcuta: el Puente Internacional Simón Bolívar, el río Pamplonita, la Torre del Reloj y el mercado.",
        about: [
          "El mapa de Cúcuta va de la plaza central al río Pamplonita, con su malecón de bancas y palmas y el Puente Internacional Simón Bolívar. La misión es que los sospechosos no crucen.",
          "Alrededor de la plaza están la Catedral de San José, el Palacio de la Gobernación, el Teatro Zulima y la Torre del Reloj; en el cerro se ve el Cristo Rey.",
        ],
        places: ["Puente Internacional Simón Bolívar", "Río Pamplonita y malecón", "Catedral de San José", "Palacio de la Gobernación", "Teatro Zulima", "Torre del Reloj", "Parque Santander", "Mercado", "Aeropuerto Camilo Daza"],
      },
      en: {
        summary: "Play in Cúcuta: the Simón Bolívar International Bridge, the Pamplonita River, the Clock Tower and the market.",
        about: [
          "The Cúcuta map runs from the main square to the Pamplonita River, with its boardwalk of benches and palms and the Simón Bolívar International Bridge. Your job is to keep the suspects from crossing.",
          "Around the square stand San José Cathedral, the Government Palace, the Zulima Theater and the Clock Tower, with Cristo Rey on the hill.",
        ],
        places: ["Simón Bolívar International Bridge", "Pamplonita River and boardwalk", "San José Cathedral", "Government Palace", "Zulima Theater", "Clock Tower", "Santander Park", "Market", "Camilo Daza airport"],
      },
    },
  },
  {
    id: "ibague",
    slug: "ibague",
    name: "Ibagué",
    text: {
      es: {
        summary: "Sigue las pistas por la Ciudad Musical: el Conservatorio del Tolima, el Panóptico, la Plaza de Bolívar y la guitarra gigante.",
        about: [
          "Ibagué es la Ciudad Musical, y el mapa lo muestra: el Conservatorio del Tolima lleva una clave de sol gigante y el Parque Centenario, una guitarra enorme.",
          "La persecución va de la Plaza de Bolívar y la Catedral al Panóptico de ladrillo rojo y el Teatro Tolima, con el Cañón del Combeima y el Nevado del Tolima al fondo.",
        ],
        places: ["Plaza de Bolívar", "Catedral de Ibagué", "Conservatorio del Tolima", "Panóptico", "Parque Centenario y su guitarra gigante", "Teatro Tolima", "Gobernación del Tolima", "Aeropuerto Perales"],
      },
      en: {
        summary: "Follow the clues through Colombia's Musical City: the Tolima Conservatory, the Panopticon, Bolívar Square and a giant guitar.",
        about: [
          "Ibagué is Colombia's Musical City, and the map shows it: the Tolima Conservatory carries a giant treble clef and Centenario Park a huge guitar.",
          "The chase goes from Bolívar Square and the Cathedral to the red-brick Panopticon and the Tolima Theater, with the Combeima Canyon and the Tolima snow peak in the background.",
        ],
        places: ["Bolívar Square", "Ibagué Cathedral", "Tolima Conservatory", "Panopticon", "Centenario Park and its giant guitar", "Tolima Theater", "Tolima Government Building", "Perales airport"],
      },
    },
  },
  {
    id: "pereira",
    slug: "pereira",
    name: "Pereira",
    text: {
      es: {
        summary: "Persecución en el Eje Cafetero: el Bolívar Desnudo, el Viaducto César Gaviria, los cafetales y el Parque Olaya Herrera.",
        about: [
          "En Pereira todo empieza junto al Bolívar Desnudo, con la Catedral de Nuestra Señora de la Pobreza, el Palacio Municipal y la Torre Central alrededor de la plaza.",
          "De ahí la banda se riega por debajo del viaducto, el lago del Parque Olaya Herrera y las hileras de los cafetales. Al fondo se ve el Nevado Santa Isabel.",
        ],
        places: ["Bolívar Desnudo", "Catedral de Nuestra Señora de la Pobreza", "Viaducto César Gaviria Trujillo", "Parque Olaya Herrera", "Cafetales", "Palacio Municipal", "Teatro Santiago Londoño", "Torre Central", "Aeropuerto Matecaña"],
      },
      en: {
        summary: "A chase in Colombia's Coffee Region: the Naked Bolívar, the César Gaviria Viaduct, the coffee farms and Olaya Herrera Park.",
        about: [
          "In Pereira it all starts by the Naked Bolívar, with Our Lady of Poverty Cathedral, the Municipal Palace and the Central Tower around the square.",
          "From there the gang spreads under the viaduct, around the lake in Olaya Herrera Park and between the coffee rows. The Santa Isabel snow peak rises in the background.",
        ],
        places: ["Naked Bolívar", "Our Lady of Poverty Cathedral", "César Gaviria Trujillo Viaduct", "Olaya Herrera Park", "Coffee farms", "Municipal Palace", "Santiago Londoño Theater", "Central Tower", "Matecaña airport"],
      },
    },
  },
  {
    id: "san_andres",
    slug: "san-andres",
    name: "San Andrés",
    text: {
      es: {
        summary: "Toda la isla de San Andrés en 3D: carritos de golf por la Circunvalar, lanchas, motos acuáticas, Johnny Cay y el Hoyo Soplador.",
        about: [
          "El mapa es la isla entera: la Avenida Circunvalar le da la vuelta y se recorre en carrito de golf, de la playa de San Luis a West View, pasando por la Cueva de Morgan y su barco pirata.",
          "En el mar se manejan lanchas y motos acuáticas, se nada y se va en lancha a Johnny Cay. En el malecón de Spratt Bight suena un grupo de calipso.",
        ],
        places: ["Avenida Circunvalar", "Playa y malecón de Spratt Bight", "Johnny Cay", "Rocky Cay y el barco encallado", "Playa de San Luis", "Hoyo Soplador", "Cueva de Morgan", "La Piscinita y West View", "La Laguna (Big Pond)", "Primera Iglesia Bautista", "Casa Museo Isleña", "Aeropuerto Gustavo Rojas Pinilla"],
      },
      en: {
        summary: "The whole island of San Andrés in 3D: golf carts on the ring road, boats, jet skis, Johnny Cay and the Blowhole.",
        about: [
          "The map is the entire island: Circunvalar Avenue rings it, and you drive it by golf cart from San Luis beach to West View, past Morgan's Cave and its pirate ship.",
          "At sea you drive boats and jet skis, swim, and take a boat to Johnny Cay. A calypso band plays on the Spratt Bight promenade.",
        ],
        places: ["Circunvalar Avenue", "Spratt Bight beach and promenade", "Johnny Cay", "Rocky Cay and the shipwreck", "San Luis beach", "Blowhole", "Morgan's Cave", "La Piscinita and West View", "Big Pond lagoon", "First Baptist Church", "Islander House Museum", "Gustavo Rojas Pinilla airport"],
      },
    },
  },
  {
    id: "cartagena",
    slug: "cartagena",
    name: "Cartagena",
    text: {
      es: {
        summary: "Cartagena en 3D: la ciudad amurallada, Getsemaní, el Castillo de San Felipe, el teleférico a La Popa, Bocagrande y Barú.",
        about: [
          "La misión pasa bajo la Torre del Reloj, entre casas de balcones de colores, coches de caballos y murallas por las que se camina frente al mar. Afuera está Getsemaní, con banderines, grafitis y la Plaza de la Trinidad.",
          "Al Castillo de San Felipe se sube y se recorren sus bóvedas, un teleférico lleva a La Popa y salen lanchas a Barú y Cholón. También están el Mercado de Bazurto y la avenida de Bocagrande.",
        ],
        places: ["Torre del Reloj", "Plaza de los Coches", "Murallas y baluartes", "Catedral de Santa Catalina", "Palacio de la Inquisición", "Iglesia de San Pedro Claver", "Getsemaní y Plaza de la Trinidad", "Castillo de San Felipe", "La Popa y su teleférico", "Bocagrande", "Mercado de Bazurto", "La Boquilla", "Islas Barú y Cholón", "Aeropuerto Rafael Núñez"],
      },
      en: {
        summary: "Cartagena in 3D: the walled city, Getsemaní, San Felipe Castle, the cable car to La Popa, Bocagrande and Barú.",
        about: [
          "The mission runs under the Clock Tower, among colorful balcony houses, horse carriages and city walls you can walk along facing the sea. Outside lies Getsemaní, with its pennants, graffiti and Trinidad Square.",
          "You can climb San Felipe Castle and explore its vaults, ride a cable car to La Popa and take boats to Barú and Cholón. Bazurto market and the Bocagrande avenue are there too.",
        ],
        places: ["Clock Tower", "Plaza de los Coches", "City walls and bastions", "Santa Catalina Cathedral", "Palace of the Inquisition", "San Pedro Claver Church", "Getsemaní and Trinidad Square", "San Felipe Castle", "La Popa and its cable car", "Bocagrande", "Bazurto market", "La Boquilla", "Barú and Cholón islands", "Rafael Núñez airport"],
      },
    },
  },
  {
    id: "santa_marta",
    slug: "santa-marta",
    name: "Santa Marta",
    text: {
      es: {
        summary: "Entre la bahía y la Sierra Nevada: persigue sospechosos por el Camellón, el Parque de los Novios, Taganga y la Quinta de San Pedro.",
        about: [
          "El mapa de Santa Marta tiene mar y montaña: el Camellón y el muelle frente a la bahía, con embarcaciones para navegar, y la Sierra Nevada con sus picos al fondo.",
          "En el centro están la Catedral Basílica, el Museo del Oro Tairona y el Parque de los Novios. Más lejos quedan la Quinta de San Pedro Alejandrino y Taganga, con su playa y sus lanchas de pescadores.",
        ],
        places: ["Camellón de la bahía", "Muelle", "Parque de los Novios", "Catedral Basílica", "Museo del Oro Tairona", "Estatua de Rodrigo de Bastidas", "Quinta de San Pedro Alejandrino", "Taganga", "Sierra Nevada", "Aeropuerto Simón Bolívar"],
      },
      en: {
        summary: "Between the bay and the Sierra Nevada: chase suspects along the seafront, Lovers' Park, Taganga and the San Pedro estate.",
        about: [
          "The Santa Marta map has sea and mountains: the seafront promenade and the pier on the bay, with boats to sail, and the peaks of the Sierra Nevada in the background.",
          "Downtown you find the Basilica Cathedral, the Tairona Gold Museum and Lovers' Park. Farther out are the San Pedro Alejandrino estate and Taganga, with its beach and fishing boats.",
        ],
        places: ["Seafront promenade", "Pier", "Lovers' Park", "Basilica Cathedral", "Tairona Gold Museum", "Rodrigo de Bastidas statue", "San Pedro Alejandrino estate", "Taganga", "Sierra Nevada", "Simón Bolívar airport"],
      },
    },
  },
  {
    id: "chaparral",
    slug: "chaparral",
    name: "Chaparral",
    text: {
      es: {
        summary: "Chaparral (Tolima), cuna de presidentes, en un juego 3D: el Monumento a los Presidentes, el río Tuluní y los cafetales.",
        about: [
          "Chaparral, en el Tolima, es la «cuna de presidentes»: en el parque principal está el monumento a Murillo Toro, Melo y Echandía, cerca de la Iglesia de San Juan Bautista.",
          "La banda se esconde entre la plaza de mercado, el coliseo, la orilla del río Tuluní y las terrazas de los cafetales, con el Cañón de Las Hermosas al fondo.",
        ],
        places: ["Monumento a los Presidentes", "Iglesia de San Juan Bautista", "Casa de la Cultura Darío Echandía", "Alcaldía", "Plaza de mercado", "Río Tuluní", "Cafetales", "Coliseo", "Aeropuerto General Navas Pardo"],
      },
      en: {
        summary: "Chaparral (Tolima), cradle of presidents, in a 3D game: the Presidents' Monument, the Tuluní River and the coffee farms.",
        about: [
          "Chaparral, in Tolima, is the “cradle of presidents”: its main square has the monument to Murillo Toro, Melo and Echandía, near St. John the Baptist Church.",
          "The gang hides in the market hall, the sports arena, the bank of the Tuluní River and the coffee terraces, with Las Hermosas Canyon in the background.",
        ],
        places: ["Presidents' Monument", "St. John the Baptist Church", "Darío Echandía Culture House", "City Hall", "Market hall", "Tuluní River", "Coffee farms", "Sports arena", "General Navas Pardo airport"],
      },
    },
  },
  {
    id: "bucaramanga",
    slug: "bucaramanga",
    name: "Bucaramanga",
    text: {
      es: {
        summary: "La Ciudad de los Parques en 3D: el Parque Santander, San Pío, el Santísimo y el teleférico del Cañón del Chicamocha.",
        about: [
          "Bucaramanga es la Ciudad de los Parques: la persecución pasa por el Parque Santander, el San Pío y el de los Niños, con la Catedral de la Sagrada Familia, el Hotel Bucarica y el Teatro Santander alrededor.",
          "En las afueras está el Santísimo en su cerro y, más lejos, el Cañón del Chicamocha con su mirador y su teleférico. El aeropuerto Palonegro queda en la meseta.",
        ],
        places: ["Parque Santander", "Catedral de la Sagrada Familia", "Parque San Pío", "Parque de los Niños", "Hotel Bucarica", "Teatro Santander", "Gobernación de Santander", "El Santísimo", "Cañón del Chicamocha y su teleférico", "Aeropuerto Palonegro"],
      },
      en: {
        summary: "Colombia's City of Parks in 3D: Santander Park, San Pío, the Santísimo and the Chicamocha Canyon cable car.",
        about: [
          "Bucaramanga is the City of Parks: the chase runs through Santander Park, San Pío Park and the Children's Park, with the Holy Family Cathedral, the Bucarica Hotel and the Santander Theater around them.",
          "On the outskirts the Santísimo stands on its hill and, farther out, the Chicamocha Canyon has its lookout and cable car. Palonegro airport sits on the plateau.",
        ],
        places: ["Santander Park", "Holy Family Cathedral", "San Pío Park", "Children's Park", "Bucarica Hotel", "Santander Theater", "Santander Government Building", "El Santísimo", "Chicamocha Canyon and its cable car", "Palonegro airport"],
      },
    },
  },
];

export const findCity = (slug: string) => CITIES.find((city) => city.slug === slug);
