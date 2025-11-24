import { CategoryScale, Chart, LinearScale, LineController, LineElement, PointElement, Title, Legend } from 'chart.js';
import { Canvas } from 'skia-canvas';
import fsp from 'node:fs/promises';
// num children allowed per family
var childPolicyNum = 1;

// starting year
var year = 1980;

// children are ages 0-20
var childPopulation = 700000000;
var childDeathRate = 10; // per year

// young adults are ages 20-40
var youngAdultPopulation = 800000000;
var youngAdultDeathRate = 5;
var percentHavingChildren = 0.8;

// middle age are ages 40-60
var middleAgePopulation = 300000000;
var middleAgeDeathRate = 12;

// old age are ages 60-80
var oldAgePopulation = 80000000;
var oldAgeDeathRate = 45;

// very old age are ages 80-100
var veryOldAgePopulation = 10000000;
var veryOldAgeDeathRate = 50; // assume no one lives after 100

// calculate total population at current year
function totalPopulation() {
  return childPopulation + youngAdultPopulation + middleAgePopulation + oldAgePopulation + veryOldAgePopulation;
}

function applyDeathRateFor20Years(population, deathRate) {
  // death rate is amount dying per 1000 * 20 years
  var percentDeath = deathRate / 1000 * 20;
  var percentRemaining = 1.0 - percentDeath;
  return population * percentRemaining;
}

function calculateNewChildPopulation() {
  var peopleHavingChildren = youngAdultPopulation * percentHavingChildren;
  // not every family will max out children, but lets say each family has at least 1 child
  var averageChildrenPerCouple = Math.random() * (childPolicyNum - 1) + 1;
  return peopleHavingChildren / 2 * averageChildrenPerCouple;
}

function fastForward20Years() {
  childPopulation = applyDeathRateFor20Years(childPopulation, childDeathRate);
  youngAdultPopulation = applyDeathRateFor20Years(youngAdultPopulation, youngAdultDeathRate);
  middleAgePopulation = applyDeathRateFor20Years(middleAgePopulation, middleAgeDeathRate);
  oldAgePopulation = applyDeathRateFor20Years(oldAgePopulation, oldAgeDeathRate);
  veryOldAgePopulation = applyDeathRateFor20Years(veryOldAgePopulation, veryOldAgeDeathRate);
  var newChildPopulation = calculateNewChildPopulation();
  veryOldAgePopulation = oldAgePopulation;
  oldAgePopulation = middleAgePopulation;
  middleAgePopulation = youngAdultPopulation;
  youngAdultPopulation = childPopulation;
  childPopulation = newChildPopulation;
  year += 20;
}

var years = [];
var totalPopulations = [];
var childPopulations = [];
var youngAdultPopulations = [];
var middleAgePopulations = [];
var oldAgePopulations = [];
var veryOldAgePopulations = [];

function recordData() {
  years.push(year);
  totalPopulations.push(totalPopulation());
  childPopulations.push(childPopulation);
  youngAdultPopulations.push(youngAdultPopulation);
  middleAgePopulations.push(middleAgePopulations);
  oldAgePopulations.push(oldAgePopulation);
  veryOldAgePopulations.push(veryOldAgePopulation);
}

for (var y = 1980; y < 2180; y = y + 20) {
  recordData();
  fastForward20Years();
}

console.log(years);
console.log(totalPopulations);

Chart.register([
  CategoryScale,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Title,
  Legend
]);

const canvas = new Canvas(1920, 1080);
const chart = new Chart(
  canvas, // TypeScript needs "as any" here
  {
    type: 'line',
    options: {
      plugins: {
        legend: {
          display: true,
        },
        title: {
          display: true,
          text: 'Population of China with ' + childPolicyNum + '-Child Policy'
        }
      }
    },
    data: {
      labels: years,
      datasets: [
        {
          label: 'Total Population',
          data: totalPopulations,
          borderColor: 'red',
          fill: false,
          tension: 0.2
        },
        {
          label: 'Child Population',
          data: childPopulations,
          borderColor: 'purple',
          fill: false,
          tension: 0.2
        },
        {
          label: 'Young Adult Population',
          data: youngAdultPopulations,
          borderColor: 'blue',
          fill: false,
          tension: 0.2
        },
        {
          label: 'Middle Age Population',
          data: middleAgePopulations,
          borderColor: 'green',
          fill: false,
          tension: 0.2
        },
        {
          label: 'Old Population',
          data: oldAgePopulations,
          borderColor: 'goldenrod',
          fill: false,
          tension: 0.2
        }
      ]
    }
  }
);
const pngBuffer = await canvas.toBuffer('png', { matte: 'white' });
await fsp.writeFile('output.png', pngBuffer);
chart.destroy();
