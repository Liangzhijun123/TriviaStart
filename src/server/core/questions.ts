import { Question } from '../../shared/types/api';

// Static question pool with 100+ trivia questions across categories
export const QUESTION_POOL: Question[] = [
  // Science & Nature (25 questions)
  {
    id: 'sci_001',
    text: 'What is the chemical symbol for gold?',
    options: ['Go', 'Gd', 'Au', 'Ag'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'easy'
  },
  {
    id: 'sci_002',
    text: 'How many bones are in the adult human body?',
    options: ['196', '206', '216', '226'],
    correctAnswer: 1,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_003',
    text: 'What is the largest planet in our solar system?',
    options: ['Saturn', 'Neptune', 'Jupiter', 'Uranus'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'easy'
  },
  {
    id: 'sci_004',
    text: 'What gas makes up approximately 78% of Earth\'s atmosphere?',
    options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Argon'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_005',
    text: 'What is the speed of light in a vacuum?',
    options: ['299,792,458 m/s', '300,000,000 m/s', '186,000 mph', '150,000,000 m/s'],
    correctAnswer: 0,
    category: 'Science',
    difficulty: 'hard'
  },
  {
    id: 'sci_006',
    text: 'Which blood type is known as the universal donor?',
    options: ['A+', 'B-', 'AB+', 'O-'],
    correctAnswer: 3,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_007',
    text: 'What is the hardest natural substance on Earth?',
    options: ['Quartz', 'Diamond', 'Titanium', 'Graphite'],
    correctAnswer: 1,
    category: 'Science',
    difficulty: 'easy'
  },
  {
    id: 'sci_008',
    text: 'How many chambers does a human heart have?',
    options: ['2', '3', '4', '5'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'easy'
  },
  {
    id: 'sci_009',
    text: 'What is the smallest unit of matter?',
    options: ['Molecule', 'Atom', 'Proton', 'Electron'],
    correctAnswer: 1,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_010',
    text: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Mercury', 'Jupiter'],
    correctAnswer: 1,
    category: 'Science',
    difficulty: 'easy'
  },
  {
    id: 'sci_011',
    text: 'What is the pH level of pure water?',
    options: ['6', '7', '8', '9'],
    correctAnswer: 1,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_012',
    text: 'Which scientist developed the theory of relativity?',
    options: ['Isaac Newton', 'Galileo Galilei', 'Albert Einstein', 'Stephen Hawking'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'easy'
  },
  {
    id: 'sci_013',
    text: 'What is the most abundant gas in the universe?',
    options: ['Helium', 'Hydrogen', 'Oxygen', 'Nitrogen'],
    correctAnswer: 1,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_014',
    text: 'How many chromosomes do humans have?',
    options: ['44', '46', '48', '50'],
    correctAnswer: 1,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_015',
    text: 'What is the study of earthquakes called?',
    options: ['Geology', 'Seismology', 'Meteorology', 'Volcanology'],
    correctAnswer: 1,
    category: 'Science',
    difficulty: 'hard'
  },
  {
    id: 'sci_016',
    text: 'Which organ produces insulin?',
    options: ['Liver', 'Kidney', 'Pancreas', 'Stomach'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_017',
    text: 'What is the chemical formula for water?',
    options: ['H2O', 'CO2', 'NaCl', 'CH4'],
    correctAnswer: 0,
    category: 'Science',
    difficulty: 'easy'
  },
  {
    id: 'sci_018',
    text: 'Which particle has no electric charge?',
    options: ['Proton', 'Electron', 'Neutron', 'Ion'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_019',
    text: 'What is the largest mammal in the world?',
    options: ['African Elephant', 'Blue Whale', 'Giraffe', 'Polar Bear'],
    correctAnswer: 1,
    category: 'Science',
    difficulty: 'easy'
  },
  {
    id: 'sci_020',
    text: 'At what temperature does water boil at sea level?',
    options: ['90°C', '95°C', '100°C', '105°C'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'easy'
  },
  {
    id: 'sci_021',
    text: 'Which vitamin is produced when skin is exposed to sunlight?',
    options: ['Vitamin A', 'Vitamin C', 'Vitamin D', 'Vitamin E'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_022',
    text: 'What is the center of an atom called?',
    options: ['Electron', 'Nucleus', 'Proton', 'Neutron'],
    correctAnswer: 1,
    category: 'Science',
    difficulty: 'easy'
  },
  {
    id: 'sci_023',
    text: 'Which gas is most responsible for global warming?',
    options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Methane'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_024',
    text: 'How many teeth does an adult human typically have?',
    options: ['28', '30', '32', '34'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'medium'
  },
  {
    id: 'sci_025',
    text: 'What is the powerhouse of the cell?',
    options: ['Nucleus', 'Ribosome', 'Mitochondria', 'Cytoplasm'],
    correctAnswer: 2,
    category: 'Science',
    difficulty: 'medium'
  },

  // History (25 questions)
  {
    id: 'hist_001',
    text: 'In which year did World War II end?',
    options: ['1944', '1945', '1946', '1947'],
    correctAnswer: 1,
    category: 'History',
    difficulty: 'easy'
  },
  {
    id: 'hist_002',
    text: 'Who was the first President of the United States?',
    options: ['Thomas Jefferson', 'John Adams', 'George Washington', 'Benjamin Franklin'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'easy'
  },
  {
    id: 'hist_003',
    text: 'Which ancient wonder of the world was located in Alexandria?',
    options: ['Hanging Gardens', 'Lighthouse', 'Colossus', 'Mausoleum'],
    correctAnswer: 1,
    category: 'History',
    difficulty: 'medium'
  },
  {
    id: 'hist_004',
    text: 'In which year did the Berlin Wall fall?',
    options: ['1987', '1988', '1989', '1990'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'medium'
  },
  {
    id: 'hist_005',
    text: 'Who was known as the "Iron Lady"?',
    options: ['Queen Elizabeth II', 'Margaret Thatcher', 'Golda Meir', 'Indira Gandhi'],
    correctAnswer: 1,
    category: 'History',
    difficulty: 'medium'
  },
  {
    id: 'hist_006',
    text: 'Which empire was ruled by Julius Caesar?',
    options: ['Greek Empire', 'Roman Empire', 'Byzantine Empire', 'Persian Empire'],
    correctAnswer: 1,
    category: 'History',
    difficulty: 'easy'
  },
  {
    id: 'hist_007',
    text: 'In which year did the Titanic sink?',
    options: ['1910', '1911', '1912', '1913'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'medium'
  },
  {
    id: 'hist_008',
    text: 'Who painted the ceiling of the Sistine Chapel?',
    options: ['Leonardo da Vinci', 'Michelangelo', 'Raphael', 'Donatello'],
    correctAnswer: 1,
    category: 'History',
    difficulty: 'medium'
  },
  {
    id: 'hist_009',
    text: 'Which war was fought between the North and South in America?',
    options: ['Revolutionary War', 'War of 1812', 'Civil War', 'Spanish-American War'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'easy'
  },
  {
    id: 'hist_010',
    text: 'Who was the first person to walk on the moon?',
    options: ['Buzz Aldrin', 'Neil Armstrong', 'John Glenn', 'Alan Shepard'],
    correctAnswer: 1,
    category: 'History',
    difficulty: 'easy'
  },
  {
    id: 'hist_011',
    text: 'Which ancient civilization built Machu Picchu?',
    options: ['Aztec', 'Maya', 'Inca', 'Olmec'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'medium'
  },
  {
    id: 'hist_012',
    text: 'In which year did World War I begin?',
    options: ['1912', '1913', '1914', '1915'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'medium'
  },
  {
    id: 'hist_013',
    text: 'Who was the last Pharaoh of Egypt?',
    options: ['Nefertiti', 'Cleopatra VII', 'Hatshepsut', 'Ankhesenamun'],
    correctAnswer: 1,
    category: 'History',
    difficulty: 'hard'
  },
  {
    id: 'hist_014',
    text: 'Which document begins with "We the People"?',
    options: ['Declaration of Independence', 'Bill of Rights', 'US Constitution', 'Articles of Confederation'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'medium'
  },
  {
    id: 'hist_015',
    text: 'Who invented the printing press?',
    options: ['Johannes Gutenberg', 'Leonardo da Vinci', 'Benjamin Franklin', 'Thomas Edison'],
    correctAnswer: 0,
    category: 'History',
    difficulty: 'medium'
  },
  {
    id: 'hist_016',
    text: 'Which city was the capital of the Byzantine Empire?',
    options: ['Rome', 'Athens', 'Constantinople', 'Alexandria'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'hard'
  },
  {
    id: 'hist_017',
    text: 'In which year did the French Revolution begin?',
    options: ['1787', '1788', '1789', '1790'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'medium'
  },
  {
    id: 'hist_018',
    text: 'Who was the British Prime Minister during most of World War II?',
    options: ['Neville Chamberlain', 'Winston Churchill', 'Clement Attlee', 'Anthony Eden'],
    correctAnswer: 1,
    category: 'History',
    difficulty: 'medium'
  },
  {
    id: 'hist_019',
    text: 'Which explorer is credited with discovering America?',
    options: ['Vasco da Gama', 'Ferdinand Magellan', 'Christopher Columbus', 'Amerigo Vespucci'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'easy'
  },
  {
    id: 'hist_020',
    text: 'What was the name of the ship on which Charles Darwin made his voyage?',
    options: ['HMS Victory', 'HMS Beagle', 'HMS Endeavour', 'HMS Bounty'],
    correctAnswer: 1,
    category: 'History',
    difficulty: 'hard'
  },
  {
    id: 'hist_021',
    text: 'Which dynasty ruled China for the longest period?',
    options: ['Ming Dynasty', 'Qing Dynasty', 'Tang Dynasty', 'Zhou Dynasty'],
    correctAnswer: 3,
    category: 'History',
    difficulty: 'hard'
  },
  {
    id: 'hist_022',
    text: 'Who wrote "The Communist Manifesto"?',
    options: ['Vladimir Lenin', 'Karl Marx', 'Friedrich Engels', 'Both Karl Marx and Friedrich Engels'],
    correctAnswer: 3,
    category: 'History',
    difficulty: 'hard'
  },
  {
    id: 'hist_023',
    text: 'Which battle is considered the turning point of World War II in Europe?',
    options: ['Battle of Britain', 'D-Day', 'Battle of Stalingrad', 'Battle of the Bulge'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'hard'
  },
  {
    id: 'hist_024',
    text: 'In which year did the United States declare independence?',
    options: ['1774', '1775', '1776', '1777'],
    correctAnswer: 2,
    category: 'History',
    difficulty: 'easy'
  },
  {
    id: 'hist_025',
    text: 'Who was the first woman to win a Nobel Prize?',
    options: ['Marie Curie', 'Dorothy Hodgkin', 'Rosalind Franklin', 'Barbara McClintock'],
    correctAnswer: 0,
    category: 'History',
    difficulty: 'medium'
  },

  // Geography (25 questions)
  {
    id: 'geo_001',
    text: 'What is the capital of Australia?',
    options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'],
    correctAnswer: 2,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_002',
    text: 'Which is the longest river in the world?',
    options: ['Amazon River', 'Nile River', 'Mississippi River', 'Yangtze River'],
    correctAnswer: 1,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_003',
    text: 'How many continents are there?',
    options: ['5', '6', '7', '8'],
    correctAnswer: 2,
    category: 'Geography',
    difficulty: 'easy'
  },
  {
    id: 'geo_004',
    text: 'Which country has the most time zones?',
    options: ['Russia', 'United States', 'China', 'France'],
    correctAnswer: 3,
    category: 'Geography',
    difficulty: 'hard'
  },
  {
    id: 'geo_005',
    text: 'What is the smallest country in the world?',
    options: ['Monaco', 'San Marino', 'Vatican City', 'Liechtenstein'],
    correctAnswer: 2,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_006',
    text: 'Which mountain range contains Mount Everest?',
    options: ['Andes', 'Rocky Mountains', 'Alps', 'Himalayas'],
    correctAnswer: 3,
    category: 'Geography',
    difficulty: 'easy'
  },
  {
    id: 'geo_007',
    text: 'What is the largest desert in the world?',
    options: ['Sahara Desert', 'Gobi Desert', 'Antarctica', 'Arabian Desert'],
    correctAnswer: 2,
    category: 'Geography',
    difficulty: 'hard'
  },
  {
    id: 'geo_008',
    text: 'Which ocean is the largest?',
    options: ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Pacific Ocean'],
    correctAnswer: 3,
    category: 'Geography',
    difficulty: 'easy'
  },
  {
    id: 'geo_009',
    text: 'What is the capital of Canada?',
    options: ['Toronto', 'Vancouver', 'Ottawa', 'Montreal'],
    correctAnswer: 2,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_010',
    text: 'Which African country is completely surrounded by South Africa?',
    options: ['Swaziland', 'Lesotho', 'Botswana', 'Namibia'],
    correctAnswer: 1,
    category: 'Geography',
    difficulty: 'hard'
  },
  {
    id: 'geo_011',
    text: 'What is the deepest point on Earth?',
    options: ['Mariana Trench', 'Puerto Rico Trench', 'Java Trench', 'Peru-Chile Trench'],
    correctAnswer: 0,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_012',
    text: 'Which country is both in Europe and Asia?',
    options: ['Russia', 'Turkey', 'Kazakhstan', 'All of the above'],
    correctAnswer: 3,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_013',
    text: 'What is the highest waterfall in the world?',
    options: ['Niagara Falls', 'Victoria Falls', 'Angel Falls', 'Iguazu Falls'],
    correctAnswer: 2,
    category: 'Geography',
    difficulty: 'hard'
  },
  {
    id: 'geo_014',
    text: 'Which sea is the saltiest?',
    options: ['Dead Sea', 'Red Sea', 'Mediterranean Sea', 'Caspian Sea'],
    correctAnswer: 0,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_015',
    text: 'What is the largest island in the world?',
    options: ['Madagascar', 'Greenland', 'New Guinea', 'Borneo'],
    correctAnswer: 1,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_016',
    text: 'Which country has the longest coastline?',
    options: ['Russia', 'Canada', 'Norway', 'Chile'],
    correctAnswer: 1,
    category: 'Geography',
    difficulty: 'hard'
  },
  {
    id: 'geo_017',
    text: 'What is the capital of Brazil?',
    options: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador'],
    correctAnswer: 2,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_018',
    text: 'Which strait separates Europe and Africa?',
    options: ['Strait of Gibraltar', 'Bosphorus Strait', 'Strait of Hormuz', 'Strait of Malacca'],
    correctAnswer: 0,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_019',
    text: 'What is the most populous city in the world?',
    options: ['New York', 'Tokyo', 'Shanghai', 'Delhi'],
    correctAnswer: 1,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_020',
    text: 'Which lake is the largest by surface area?',
    options: ['Lake Superior', 'Caspian Sea', 'Lake Victoria', 'Lake Huron'],
    correctAnswer: 1,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_021',
    text: 'What is the driest place on Earth?',
    options: ['Death Valley', 'Sahara Desert', 'Atacama Desert', 'Antarctica'],
    correctAnswer: 2,
    category: 'Geography',
    difficulty: 'hard'
  },
  {
    id: 'geo_022',
    text: 'Which country is known as the Land of the Rising Sun?',
    options: ['China', 'South Korea', 'Japan', 'Thailand'],
    correctAnswer: 2,
    category: 'Geography',
    difficulty: 'easy'
  },
  {
    id: 'geo_023',
    text: 'What is the southernmost continent?',
    options: ['South America', 'Africa', 'Australia', 'Antarctica'],
    correctAnswer: 3,
    category: 'Geography',
    difficulty: 'easy'
  },
  {
    id: 'geo_024',
    text: 'Which river flows through Paris?',
    options: ['Thames', 'Rhine', 'Seine', 'Danube'],
    correctAnswer: 2,
    category: 'Geography',
    difficulty: 'medium'
  },
  {
    id: 'geo_025',
    text: 'What is the largest country by land area?',
    options: ['Canada', 'China', 'United States', 'Russia'],
    correctAnswer: 3,
    category: 'Geography',
    difficulty: 'easy'
  },

  // Sports & Entertainment (25 questions)
  {
    id: 'sport_001',
    text: 'How many players are on a basketball team on the court at one time?',
    options: ['4', '5', '6', '7'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'easy'
  },
  {
    id: 'sport_002',
    text: 'Which sport is known as "The Beautiful Game"?',
    options: ['Basketball', 'Tennis', 'Soccer/Football', 'Baseball'],
    correctAnswer: 2,
    category: 'Sports',
    difficulty: 'easy'
  },
  {
    id: 'sport_003',
    text: 'How often are the Summer Olympic Games held?',
    options: ['Every 2 years', 'Every 3 years', 'Every 4 years', 'Every 5 years'],
    correctAnswer: 2,
    category: 'Sports',
    difficulty: 'easy'
  },
  {
    id: 'sport_004',
    text: 'In which sport would you perform a slam dunk?',
    options: ['Volleyball', 'Basketball', 'Tennis', 'Badminton'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'easy'
  },
  {
    id: 'sport_005',
    text: 'What is the maximum score possible in ten-pin bowling?',
    options: ['200', '250', '300', '350'],
    correctAnswer: 2,
    category: 'Sports',
    difficulty: 'medium'
  },
  {
    id: 'sport_006',
    text: 'Which tennis tournament is played on clay courts?',
    options: ['Wimbledon', 'US Open', 'French Open', 'Australian Open'],
    correctAnswer: 2,
    category: 'Sports',
    difficulty: 'medium'
  },
  {
    id: 'sport_007',
    text: 'How many holes are there in a standard round of golf?',
    options: ['16', '17', '18', '19'],
    correctAnswer: 2,
    category: 'Sports',
    difficulty: 'easy'
  },
  {
    id: 'sport_008',
    text: 'Which country has won the most FIFA World Cups?',
    options: ['Germany', 'Argentina', 'Italy', 'Brazil'],
    correctAnswer: 3,
    category: 'Sports',
    difficulty: 'medium'
  },
  {
    id: 'sport_009',
    text: 'In American football, how many points is a touchdown worth?',
    options: ['3', '6', '7', '8'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'medium'
  },
  {
    id: 'sport_010',
    text: 'Which sport uses the terms "love", "deuce", and "advantage"?',
    options: ['Badminton', 'Tennis', 'Squash', 'Table Tennis'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'medium'
  },
  {
    id: 'sport_011',
    text: 'How many rings are on the Olympic flag?',
    options: ['4', '5', '6', '7'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'easy'
  },
  {
    id: 'sport_012',
    text: 'Which boxer was known as "The Greatest"?',
    options: ['Mike Tyson', 'Muhammad Ali', 'Joe Frazier', 'George Foreman'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'medium'
  },
  {
    id: 'sport_013',
    text: 'In which sport would you find a pommel horse?',
    options: ['Track and Field', 'Gymnastics', 'Wrestling', 'Swimming'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'medium'
  },
  {
    id: 'sport_014',
    text: 'What is the diameter of a basketball hoop in inches?',
    options: ['16', '17', '18', '19'],
    correctAnswer: 2,
    category: 'Sports',
    difficulty: 'hard'
  },
  {
    id: 'sport_015',
    text: 'Which Formula 1 driver has won the most championships?',
    options: ['Ayrton Senna', 'Michael Schumacher', 'Lewis Hamilton', 'Sebastian Vettel'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'hard'
  },
  {
    id: 'sport_016',
    text: 'In baseball, how many strikes result in an out?',
    options: ['2', '3', '4', '5'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'easy'
  },
  {
    id: 'sport_017',
    text: 'Which swimming stroke is fastest?',
    options: ['Backstroke', 'Breaststroke', 'Butterfly', 'Freestyle'],
    correctAnswer: 3,
    category: 'Sports',
    difficulty: 'medium'
  },
  {
    id: 'sport_018',
    text: 'How many players are on a soccer team on the field at one time?',
    options: ['9', '10', '11', '12'],
    correctAnswer: 2,
    category: 'Sports',
    difficulty: 'easy'
  },
  {
    id: 'sport_019',
    text: 'Which sport is Tiger Woods famous for?',
    options: ['Tennis', 'Golf', 'Baseball', 'Basketball'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'easy'
  },
  {
    id: 'sport_020',
    text: 'In ice hockey, what is it called when a player scores three goals in one game?',
    options: ['Triple', 'Hat trick', 'Three-pointer', 'Grand slam'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'medium'
  },
  {
    id: 'sport_021',
    text: 'Which country hosted the 2016 Summer Olympics?',
    options: ['China', 'United Kingdom', 'Brazil', 'Russia'],
    correctAnswer: 2,
    category: 'Sports',
    difficulty: 'medium'
  },
  {
    id: 'sport_022',
    text: 'What is the maximum number of clubs a golfer can carry?',
    options: ['12', '13', '14', '15'],
    correctAnswer: 2,
    category: 'Sports',
    difficulty: 'hard'
  },
  {
    id: 'sport_023',
    text: 'In volleyball, how many players are on each team on the court?',
    options: ['5', '6', '7', '8'],
    correctAnswer: 1,
    category: 'Sports',
    difficulty: 'medium'
  },
  {
    id: 'sport_024',
    text: 'Which sport uses a shuttlecock?',
    options: ['Tennis', 'Squash', 'Badminton', 'Table Tennis'],
    correctAnswer: 2,
    category: 'Sports',
    difficulty: 'easy'
  },
  {
    id: 'sport_025',
    text: 'How long is a marathon in miles?',
    options: ['24.2', '25.2', '26.2', '27.2'],
    correctAnswer: 2,
    category: 'Sports',
    difficulty: 'medium'
  }
];

/**
 * Validates that a question has all required fields and proper format
 */
export function validateQuestion(question: Question): boolean {
  // Check required fields exist
  if (!question.id || !question.text || !question.options || !question.category || !question.difficulty) {
    return false;
  }

  // Check options array has exactly 4 items
  if (!Array.isArray(question.options) || question.options.length !== 4) {
    return false;
  }

  // Check correctAnswer is valid index (0-3)
  if (typeof question.correctAnswer !== 'number' || question.correctAnswer < 0 || question.correctAnswer > 3) {
    return false;
  }

  // Check difficulty is valid
  if (!['easy', 'medium', 'hard'].includes(question.difficulty)) {
    return false;
  }

  // Check all options are non-empty strings
  if (question.options.some(option => typeof option !== 'string' || option.trim().length === 0)) {
    return false;
  }

  // Check text is non-empty string
  if (typeof question.text !== 'string' || question.text.trim().length === 0) {
    return false;
  }

  return true;
}

/**
 * Formats a question for display, ensuring proper text formatting
 */
export function formatQuestion(question: Question): Question {
  return {
    ...question,
    text: question.text.trim(),
    options: question.options.map(option => option.trim()),
    category: question.category.trim(),
  };
}

/**
 * Selects random questions without duplicates for a game session
 * @param count Number of questions to select (default: 5)
 * @param excludeIds Array of question IDs to exclude from selection
 * @param category Optional category filter
 * @param difficulty Optional difficulty filter
 * @returns Array of selected questions
 */
export function selectRandomQuestions(
  count: number = 5,
  excludeIds: string[] = [],
  category?: string,
  difficulty?: 'easy' | 'medium' | 'hard'
): Question[] {
  // Filter questions based on criteria
  let availableQuestions = QUESTION_POOL.filter(question => {
    // Exclude already used questions
    if (excludeIds.includes(question.id)) {
      return false;
    }

    // Filter by category if specified
    if (category && question.category !== category) {
      return false;
    }

    // Filter by difficulty if specified
    if (difficulty && question.difficulty !== difficulty) {
      return false;
    }

    return true;
  });

  // Validate all questions before selection
  availableQuestions = availableQuestions.filter(validateQuestion);

  // If not enough questions available, throw error
  if (availableQuestions.length < count) {
    throw new Error(`Not enough questions available. Requested: ${count}, Available: ${availableQuestions.length}`);
  }

  // Shuffle array using Fisher-Yates algorithm
  const shuffled = [...availableQuestions];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const itemI = shuffled[i];
    const itemJ = shuffled[j];
    if (itemI && itemJ) {
      shuffled[i] = itemJ;
      shuffled[j] = itemI;
    }
  }

  // Return first 'count' questions, formatted
  return shuffled.slice(0, count).map(formatQuestion);
}

/**
 * Gets questions by category
 */
export function getQuestionsByCategory(category: string): Question[] {
  return QUESTION_POOL.filter(question => 
    question.category === category && validateQuestion(question)
  ).map(formatQuestion);
}

/**
 * Gets questions by difficulty
 */
export function getQuestionsByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): Question[] {
  return QUESTION_POOL.filter(question => 
    question.difficulty === difficulty && validateQuestion(question)
  ).map(formatQuestion);
}

/**
 * Gets all available categories
 */
export function getAvailableCategories(): string[] {
  const categories = new Set(QUESTION_POOL.map(q => q.category));
  return Array.from(categories).sort();
}

/**
 * Gets question statistics
 */
export function getQuestionStats() {
  const total = QUESTION_POOL.length;
  const byCategory = QUESTION_POOL.reduce((acc, q) => {
    acc[q.category] = (acc[q.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const byDifficulty = QUESTION_POOL.reduce((acc, q) => {
    acc[q.difficulty] = (acc[q.difficulty] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    total,
    byCategory,
    byDifficulty,
    categories: getAvailableCategories()
  };
}