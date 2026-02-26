class BougeExtension {
    constructor(runtime) {
        this.runtime = runtime;
        // Stockage des positions et timers pour chaque sprite/clône
        this.prevData = new Map();
    }

    getInfo() {
        return {
            id: 'bougeExtension',
            name: 'Bouge',
            blocks: [
                {
                    opcode: 'bouge?',
                    blockType: 'BOOLEAN',
                    text: 'bouge ?',
                },
                {
                    opcode: 'immobileDepuis',
                    blockType: 'BOOLEAN',
                    text: 'immobile depuis [SECONDES] secondes',
                    arguments: {
                        SECONDES: {
                            type: 'number',
                            defaultValue: 1
                        }
                    }
                },
                {
                    opcode: 'distanceDerniereFrame',
                    blockType: 'REPORTER',
                    text: 'distance depuis dernière frame'
                }
            ]
        };
    }

    // Bloc booléen : bouge ?
    bouge?({target}) {
        const id = target.id;
        const prev = this._getPrev(id, target);
        const moved = target.x !== prev.x || target.y !== prev.y;

        // Mettre à jour la position précédente et le timer
        this.prevData.set(id, {
            x: target.x,
            y: target.y,
            lastMoveTime: moved ? this.runtime.currentMS : (this.prevData.get(id)?.lastMoveTime || this.runtime.currentMS)
        });

        return moved;
    }

    // Bloc booléen : immobile depuis x secondes
    immobileDepuis({target, SECONDES}) {
        const id = target.id;
        this.bouge?({target}); // met à jour les données
        const lastMove = this.prevData.get(id)?.lastMoveTime || this.runtime.currentMS;
        const elapsed = (this.runtime.currentMS - lastMove) / 1000; // en secondes
        return elapsed >= SECONDES;
    }

    // Bloc reporter : distance depuis dernière frame
    distanceDerniereFrame({target}) {
        const id = target.id;
        const prev = this._getPrev(id, target);
        const dx = target.x - prev.x;
        const dy = target.y - prev.y;
        return Math.sqrt(dx*dx + dy*dy);
    }

    // Méthode interne pour récupérer les positions précédentes
    _getPrev(id, target) {
        if (!this.prevData.has(id)) {
            this.prevData.set(id, {x: target.x, y: target.y, lastMoveTime: this.runtime.currentMS});
        }
        return this.prevData.get(id);
    }
}

module.exports = BougeExtension;
