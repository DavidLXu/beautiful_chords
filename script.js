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
        
        // Regenerate piano on window resize
        window.addEventListener('resize', () => {
            this.generatePiano();
        });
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
    
    getOctaveCount() {
        // Determine octave count based on screen size
        if (window.innerWidth <= 768) {
            return 1; // Mobile: 1 octave
        } else if (window.innerWidth <= 1200) {
            return 2; // Tablet: 2 octaves
        } else {
            return 3; // Desktop: 3 octaves
        }
    }

    generatePiano() {
        this.piano.innerHTML = '';
        
        const octaveCount = this.getOctaveCount();
        const whiteKeyWidth = this.getWhiteKeyWidth();
        const blackKeyWidth = this.getBlackKeyWidth();
        const keyHeights = this.getKeyHeights();
        
        // Generate octaves starting from C
        let whiteKeyIndex = 0;
        for (let octave = 0; octave < octaveCount; octave++) {
            for (let i = 0; i < this.whiteKeys.length; i++) {
                const note = this.whiteKeys[i];
                const key = document.createElement('div');
                key.className = 'white-key';
                key.dataset.note = note + (octave + 4);
                key.style.width = whiteKeyWidth + 'px';
                key.style.height = keyHeights.white + 'px';
                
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
            this.generateBlackKeys(whiteKeys, octaveCount, blackKeyWidth, whiteKeyWidth, keyHeights);
        }, 10);
    }

    getWhiteKeyWidth() {
        const screenWidth = window.innerWidth;
        if (screenWidth <= 768) {
            return Math.max(35, (screenWidth - 80) / 7); // Mobile: fit 7 keys with padding
        } else if (screenWidth <= 1200) {
            return 40; // Tablet: medium size
        } else {
            return 45; // Desktop: larger keys
        }
    }

    getBlackKeyWidth() {
        const whiteKeyWidth = this.getWhiteKeyWidth();
        return Math.max(20, whiteKeyWidth * 0.6); // Black keys are 60% of white key width
    }

    getKeyHeights() {
        const screenWidth = window.innerWidth;
        if (screenWidth <= 768) {
            return { white: 140, black: 85 }; // Mobile heights
        } else if (screenWidth <= 1200) {
            return { white: 160, black: 100 }; // Tablet heights
        } else {
            return { white: 180, black: 110 }; // Desktop heights
        }
    }

    generateBlackKeys(whiteKeys, octaveCount, blackKeyWidth, whiteKeyWidth, keyHeights) {
        // Black key positions within each octave: after C, D, F, G, A
        const blackKeyPattern = [0, 1, 3, 4, 5]; // Positions within octave
        
        for (let octave = 0; octave < octaveCount; octave++) {
            blackKeyPattern.forEach((patternPos, index) => {
                const whiteKeyIndex = octave * 7 + patternPos;
                if (whiteKeyIndex < whiteKeys.length - 1) {
                    const whiteKey = whiteKeys[whiteKeyIndex];
                    const blackNoteIndex = [1, 3, 6, 8, 10][index]; // C#, D#, F#, G#, A#
                    const blackNote = this.notes[blackNoteIndex];
                    
                    const blackKey = document.createElement('div');
                    blackKey.className = 'black-key';
                    blackKey.dataset.note = blackNote + (octave + 4);
                    blackKey.style.width = blackKeyWidth + 'px';
                    blackKey.style.height = keyHeights.black + 'px';
                    blackKey.style.left = (whiteKey.offsetLeft + whiteKeyWidth - blackKeyWidth/2) + 'px';
                    
                    const blackLabel = document.createElement('div');
                    blackLabel.className = 'key-label';
                    blackLabel.textContent = blackNote;
                    blackKey.appendChild(blackLabel);
                    
                    this.piano.appendChild(blackKey);
                }
            });
        }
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