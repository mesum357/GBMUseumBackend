import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from '../config/database.js';
import Blog from '../models/Blog.js';
import Book from '../models/Library.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../../.env') });

const blogs = [
  {
    title: "The Architecture of Baltit Fort",
    author: "Museum Curator",
    category: "Heritage",
    date: new Date("2023-11-15"),
    readTime: 6,
    image: "/assets/img/culture/baltit2.jpg",
    excerpt: "Discover the 700-year-old architectural marvel that stands as a symbol of Hunza's rich history.",
    content: "Baltit Fort, located in the Hunza valley of Gilgit-Baltistan, Pakistan, is an ancient fort that has been perched on a magnificent stilt above Karimabad for over 700 years. The fort is an exemplary exhibit of traditional Wakhi/Tibetan architecture. In this article, we delve deep into the construction mechanisms and cultural influences that birthed this grand structure."
  },
  {
    title: "Traditional Festivals of GB",
    author: "Cultural Historian",
    category: "Culture",
    date: new Date("2023-10-22"),
    readTime: 4,
    image: "/assets/img/culture/shaap3.jpg",
    excerpt: "A deep dive into the vibrant festivals that define the cultural tapestry of the region.",
    content: "Gilgit-Baltistan is home to diverse cultures and ethnic groups. Festivals here are colorful and deeply rooted in historical, agricultural, and religious traditions. From the Navroz celebrations to the Shandoor Polo festival, each event is marked with distinct local flavors, music, and traditional dances like the famous sword dance."
  },
  {
    title: "Uncovering Ancient Petroglyphs",
    author: "Archaeology Team",
    category: "Archaeology",
    date: new Date("2023-09-08"),
    readTime: 8,
    image: "/assets/img/Prehistoric/rockcraving.png",
    excerpt: "Exploring the mysterious rock art along the Indus River that dates back thousands of years.",
    content: "Along the ancient trade routes that followed the mighty Indus river, tens of thousands of rock carvings and inscriptions tell the story of prehistoric times. The Chilas petroglyphs, in particular, serve as a vast open-air museum, detailing the journeys of ancient travelers, monks, and merchants."
  },
  {
    title: "The Legacy of the Silk Route",
    author: "History Department",
    category: "History",
    date: new Date("2023-08-30"),
    readTime: 5,
    image: "/assets/img/silk/silk4.png",
    excerpt: "How the ancient trade paths shaped the economy and cultural exchanges in Gilgit-Baltistan.",
    content: "The Silk Road or Silk Route was an ancient network of trade routes that were for centuries central to cultural interaction connecting the East and West. Gilgit-Baltistan lay at the crossroads of this historic route, fostering immense cultural exchange and leaving behind a legacy that still impacts the region's economy today."
  }
];

const books = [
  {
    title: "Where Three Empires Meet",
    author: "E.F. Knight",
    year: 1893,
    category: "History",
    cover: "/assets/img/modern/sikh11.png",
    description: "A prominent classic narrative of travel in Gilgit, Baltistan, and Kashmir during the historic epoch of the 'Great Game'.",
    pages: 350,
    pdfUrl: "#",
    rating: 4.8,
    reviewCount: 15
  },
  {
    title: "The Gilgit Rebellion 1947",
    author: "William Brown",
    year: 2014,
    category: "Modern History",
    cover: "/assets/img/culture/rakaposhi1.jpg",
    description: "The commanding officer of the Gilgit Scouts reveals a first-hand account of the legendary rebellion bringing revolution.",
    pages: 420,
    pdfUrl: "#",
    rating: 4.9,
    reviewCount: 22
  },
  {
    title: "History of Northern Areas",
    author: "Prof. A.H. Dani",
    year: 2001,
    category: "Archaeology",
    cover: "/assets/img/Prehistoric/chilasdas.png",
    description: "An extensive, scholarly deep dive analyzing the archaeological, political, and cultural timeline of the Northern Areas.",
    pages: 512,
    pdfUrl: "#",
    rating: 4.7,
    reviewCount: 18
  },
  {
    title: "Baltistan in History",
    author: "Syed Muhammad Abbas",
    year: 1985,
    category: "History",
    cover: "/assets/img/modern/fort.png",
    description: "Unraveling the dynasties, rulers, and spiritual philosophies that shaped the Baltistan valleys throughout the ages.",
    pages: 315,
    pdfUrl: "#",
    rating: 4.5,
    reviewCount: 10
  }
];

const seedData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await Blog.deleteMany({});
    await Book.deleteMany({});

    console.log('Inserting blogs...');
    await Blog.insertMany(blogs);
    
    console.log('Inserting books...');
    await Book.insertMany(books);

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
