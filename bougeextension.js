(function() {
    class BougeExtension {
        constructor(runtime) {
            this.runtime = runtime;
            this.prevData = new Map(); // stocke x/y et temps dernier mouvement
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
                            SECONDES: { type: 'number', defaultValue: 1 }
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

        // Retourne vrai si le sprite/clône a bougé depuis la dernière frame
        'bouge?'({target}) {
            const id = target.id;
            const prev = this.prevData.get(id) || {x: target.x, y: target.y, lastMoveTime: this.runtime.currentMS};
            const moved = target.x !== prev.x || target.y !== prev.y;

            this.prevData.set(id, {
                x: target.x,
                y: target.y,
                lastMoveTime: moved ? this.runtime.currentMS : prev.lastMoveTime
            });

            return moved;
        }

        // Retourne vrai si le sprite/clône est immobile depuis SECONDES secondes
        'immobileDepuis'({target, SECONDES}) {
            this['bouge?']({target}); // met à jour les données
            const data = this.prevData.get(target.id);
            if (!data) return false;
            const elapsed = (this.runtime.currentMS - data.lastMoveTime) / 1000;
            return elapsed >= SECONDES;
        }

        // Retourne la distance parcourue depuis la dernière frame
        'distanceDerniereFrame'({target}) {
            const id = target.id;
            const prev = this.prevData.get(id) || {x: target.x, y: target.y};
            const dx = target.x - prev.x;
            const dy = target.y - prev.y;
            return Math.sqrt(dx*dx + dy*dy);
        }
    }

    // Enregistre l’extension dans Turbowarp
    if (typeof Scratch !== 'undefined' && Scratch.extensions) {
        Scratch.extensions.register(new BougeExtension());
    } else {
        window.BougeExtension = BougeExtension; // fallback global
    }
})();
