class BougeExtension {
    constructor(runtime) {
        this.runtime = runtime;
        this.prevData = new Map(); // position et temps par sprite/clône
    }

    getInfo() {
        return {
            id: 'bougeExtension',
            name: 'Bouge ?',
            blocks: [
                {
                    opcode: 'bouge?',
                    blockType: 'BOOLEAN',
                    text: 'bouge ?'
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

    // Retourne vrai si le sprite/clône bouge depuis la dernière frame
    'bouge?'({target}) {
        const id = target.id;
        const prev = this._getPrev(id, target);

        const moved = target.x !== prev.x || target.y !== prev.y;

        // Mettre à jour la position et éventuellement le moment du dernier mouvement
        this.prevData.set(id, {
            x: target.x,
            y: target.y,
            lastMoveTime: moved ? this.runtime.currentMS : prev.lastMoveTime
        });

        return moved;
    }

    // Retourne vrai si le sprite/clône est immobile depuis SECONDES secondes
    'immobileDepuis'({target, SECONDES}) {
        this['bouge?']({target}); // mettre à jour
        const id = target.id;
        const data = this.prevData.get(id);
        if (!data) return false;

        const elapsed = (this.runtime.currentMS - data.lastMoveTime) / 1000;
        return elapsed >= SECONDES;
    }

    // Reporter : distance parcourue depuis la dernière frame
    'distanceDerniereFrame'({target}) {
        const id = target.id;
        const prev = this._getPrev(id, target);
        const dx = target.x - prev.x;
        const dy = target.y - prev.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // Méthode interne : crée une entrée initiale si non existante
    _getPrev(id, target) {
        if (!this.prevData.has(id)) {
            this.prevData.set(id, {
                x: target.x,
                y: target.y,
                lastMoveTime: this.runtime.currentMS
            });
        }
        return this.prevData.get(id);
    }
}

module.exports = BougeExtension;
