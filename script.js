class ChordProgressionApp {
    constructor() {
        this.notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        this.whiteKeys = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
        this.blackKeys = ['C#', 'D#', 'F#', 'G#', 'A#'];
        
        this.progressions = {
            '4536251': [4, 5, 3, 6, 2, 5, 1],
            '15634145': [1, 5, 6, 3, 4, 1, 4, 5],
            '16425': [1, 6, 4, 2, 5],
            '26451': [2, 6, 4, 5, 1]
        };
        
        this.currentChordIndex = 0;
        this.currentProgression = [];
        this.selectedKey = 'C';
        
        this.initializeElements();
        this.generatePiano();
        this.bindEvents();
    }
    
    initializeElements() {
        this.keySelect = document.getElementById('key-select');
        this.progressionSelect = document.getElementById('progression-select');
        this.playProgressionBtn = document.getElementById('play-progression');
        this.nextChordBtn = document.getElementById('next-chord');
        this.resetBtn = document.getElementById('reset');
        this.chordName = document.getElementById('chord-name');
        this.chordNotes = document.getElementById('chord-notes');
        this.progressionChords = document.getElementById('progression-chords');
        this.piano = document.getElementById('piano');
    }
    
    generatePiano() {
        this.piano.innerHTML = '';
        
        // Generate 2 octaves starting from C
        let whiteKeyIndex = 0;
        for (let octave = 0; octave < 2; octave++) {
            for (let i = 0; i < this.whiteKeys.length; i++) {
                const note = this.whiteKeys[i];
                const key = document.createElement('div');
                key.className = 'white-key';
                key.dataset.note = note + (octave + 4);
                
                const label = document.createElement('div');
                label.className = 'key-label';
                label.textContent = note;
                key.appendChild(label);
                
                this.piano.appendChild(key);
                whiteKeyIndex++;
            }
        }
        
        // Add black keys after white keys are positioned
        setTimeout(() => {
            const whiteKeys = this.piano.querySelectorAll('.white-key');
            const blackKeyPositions = [0, 1, 3, 4, 5, 7, 8, 10, 11, 12]; // Positions for C#, D#, F#, G#, A# in 2 octaves
            
            blackKeyPositions.forEach((pos, index) => {
                if (pos < whiteKeys.length - 1) {
                    const whiteKey = whiteKeys[pos];
                    const octave = Math.floor(index / 5);
                    const blackNoteIndex = [1, 3, 6, 8, 10][index % 5]; // C#, D#, F#, G#, A#
                    const blackNote = this.notes[blackNoteIndex];
                    
                    const blackKey = document.createElement('div');
                    blackKey.className = 'black-key';
                    blackKey.dataset.note = blackNote + (octave + 4);
                    blackKey.style.left = (whiteKey.offsetLeft + 28) + 'px';
                    
                    const blackLabel = document.createElement('div');
                    blackLabel.className = 'key-label';
                    blackLabel.textContent = blackNote;
                    blackKey.appendChild(blackLabel);
                    
                    this.piano.appendChild(blackKey);
                }
            });
        }, 10);
    }
    
    getScaleNotes(key) {
        const keyIndex = this.notes.indexOf(key);
        const majorScaleIntervals = [0, 2, 4, 5, 7, 9, 11]; // Major scale intervals in semitones
        
        return majorScaleIntervals.map(interval => {
            const noteIndex = (keyIndex + interval) % 12;
            return this.notes[noteIndex];
        });
    }
    
    getScaleDegreeChord(key, degree) {
        const scaleNotes = this.getScaleNotes(key);
        const chordQualities = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'];
        
        // Get the root note (1st note of the chord)
        const root = scaleNotes[degree - 1];
        const chordType = chordQualities[degree - 1];
        
        // Build triad using scale degrees: root, 3rd, 5th
        const third = scaleNotes[(degree - 1 + 2) % 7]; // 3rd scale degree above root
        const fifth = scaleNotes[(degree - 1 + 4) % 7]; // 5th scale degree above root
        
        return {
            root,
            type: chordType,
            notes: [root, third, fifth],
            name: this.getChordName(root, chordType)
        };
    }
    
    getChordName(root, type) {
        if (type === 'major') return root;
        if (type === 'minor') return root + 'm';
        if (type === 'diminished') return root + '°';
        return root;
    }
    
    highlightChord(chordNotes) {
        // Clear previous highlights
        document.querySelectorAll('.white-key, .black-key').forEach(key => {
            key.classList.remove('active');
        });
        
        // Highlight chord notes
        chordNotes.forEach(note => {
            const keys = document.querySelectorAll(`[data-note^="${note}"]`);
            keys.forEach(key => key.classList.add('active'));
        });
    }
    
    displayProgression() {
        const selectedProgression = this.progressions[this.progressionSelect.value];
        const chords = selectedProgression.map(degree => 
            this.getScaleDegreeChord(this.selectedKey, degree)
        );
        
        this.currentProgression = chords;
        this.currentChordIndex = 0;
        
        // Display all chords in progression
        this.progressionChords.innerHTML = '';
        chords.forEach((chord, index) => {
            const chordDiv = document.createElement('div');
            chordDiv.className = 'progression-chord';
            chordDiv.textContent = chord.name;
            chordDiv.addEventListener('click', () => {
                this.currentChordIndex = index;
                this.displayCurrentChord();
            });
            this.progressionChords.appendChild(chordDiv);
        });
        
        this.displayCurrentChord();
    }
    
    displayCurrentChord() {
        if (this.currentProgression.length === 0) return;
        
        const chord = this.currentProgression[this.currentChordIndex];
        this.chordName.textContent = chord.name;
        this.chordNotes.textContent = chord.notes.join(' - ');
        
        // Update progression display
        document.querySelectorAll('.progression-chord').forEach((div, index) => {
            div.classList.toggle('active', index === this.currentChordIndex);
        });
        
        // Highlight chord on piano
        this.highlightChord(chord.notes);
    }
    
    nextChord() {
        if (this.currentProgression.length === 0) return;
        
        this.currentChordIndex = (this.currentChordIndex + 1) % this.currentProgression.length;
        this.displayCurrentChord();
    }
    
    reset() {
        this.currentChordIndex = 0;
        this.currentProgression = [];
        this.chordName.textContent = 'Select a progression';
        this.chordNotes.textContent = '';
        this.progressionChords.innerHTML = '';
        
        // Clear piano highlights
        document.querySelectorAll('.white-key, .black-key').forEach(key => {
            key.classList.remove('active');
        });
    }
    
    bindEvents() {
        this.keySelect.addEventListener('change', (e) => {
            this.selectedKey = e.target.value;
            if (this.currentProgression.length > 0) {
                this.displayProgression();
            }
        });
        
        this.playProgressionBtn.addEventListener('click', () => {
            this.displayProgression();
        });
        
        this.nextChordBtn.addEventListener('click', () => {
            this.nextChord();
        });
        
        this.resetBtn.addEventListener('click', () => {
            this.reset();
        });
        
        // Piano key clicks for interaction
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('white-key') || e.target.classList.contains('black-key')) {
                const note = e.target.dataset.note;
                console.log('Clicked note:', note);
                // You could add sound here if desired
            }
        });
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ChordProgressionApp();
});