import { initLattice } from './lattice.js';

const params = new URLSearchParams(location.search);
document.getElementById('next').value = params.get('next') || '/';
if (params.has('fehler')) document.getElementById('fehler').hidden = false;

initLattice(document.getElementById('lattice'), { struktur: 'kfz', zellen: 3, interaktiv: false, versatz: false });
