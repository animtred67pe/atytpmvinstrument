var AT_Visualisation = function(width, height) {
    this.canvas = document.createElement("canvas");
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
    this.ctx = this.canvas.getContext('2d');
    this.channelColor = [
        "#2f5fed", // 0
        "#ed752f", // 1
        "#2fed5f", // 2
        "#ed2f78", // 3
        "#31f7f7", // 4
        "#dd31f7", // 5
        "#94f731", // 6
        "#4931f7", // 7
        "#f7c631", // 8
        "#31aef7", // 9
        "#f73131", // 10
        "#31f7ab", // 11
        "#f731c6", // 12
        "#4cf731", // 13
        "#9431f7", // 14
        "#e2fa32", // 15
    ];
    this._counter = 0;
    this._rotation = 0;
    this.currentTime = 0;
    this.visualisationType = Math.round(Math.random() * 2);
    this.circles = [];
    this.bounces = [];
    this.totalVolume = 0;
    this.initBounces();
    this.graphicEqualizers = [];
    this.maxGraphicEqualizers = 40;
    this.graphicEqualizersArr = new Array(this.maxGraphicEqualizers);
    for (var i = 0; i < this.maxGraphicEqualizers; i++) {
        this.graphicEqualizersArr[i] = 0;
    }
    this.onplaynote = this.onplaynote.bind(this);
}
AT_Visualisation.prototype.resize = function(width, height) {
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
}
AT_Visualisation.prototype.initBounces = function() {
    this.bounces = [];
    for (var i = 0; i < 200; i++) {
        this.bounces.push({
            x: Math.random() * 360,
            y: 0,
            vx: 0,
            vy: 0,
            color: this.channelColor[((Math.random() * 16) | 0) % 16]
        });
    }
}
AT_Visualisation.prototype.onplaynote = function(e) {
    if (this.graphicEqualizers.length < 150) {
        if (e.channel != 9) {
            this.graphicEqualizers.push({
                pitch: e.pitch,
                volume: e.volume,
                d: e.beats + 0.2,
                s: this.currentTime,
                b: 0,
                c: 0,
                h: 0
            });
        }
    }
    if (this.circles.length < 150) {
        this.circles.push({
            color: this.channelColor[e.channel],
            volume: e.volume,
            d: Math.max(0.3, e.beats) * 30,
            b: 0,
            c: this._counter,
            x: 0,
            y: 0
        });
        this._counter += 32;
    }
    var gfd = e.volume / 127;
    if (this.totalVolume < gfd) {
        this.totalVolume = gfd;
    }
}
AT_Visualisation.prototype.resetVir = function() {
    this.circles = [];
    this.graphicEqualizers = [];
    this.initBounces();
}
AT_Visualisation.prototype.step = function(dt) {
    var gdfgd = dt / 0.033;
    this.currentTime += dt;
    var ds = [];
    for (var i5 = 0; i5 < this.circles.length; i5++) {
        var s2 = this.circles[i5];
        if (s2.b < s2.d) {
            ds.push(s2);
        }
    }
    this.circles = ds;
    for (var i2 = 0; i2 < this.circles.length; i2++) {
        var o = this.circles[i2];
        var tdir = (o.c + (this._rotation * Math.sin((o.d * 4) * Math.PI / 180)));
        var tradius = Math.min((o.d / 64) * (o.volume * 3), 160);
        o.x = (Math.sin(tdir * Math.PI / 180)) * tradius;
        o.y = (Math.cos(tdir * Math.PI / 180)) * tradius;
        o.b += gdfgd;
    }
    var ds2 = [];
    for (var i5 = 0; i5 < this.graphicEqualizers.length; i5++) {
        var s2 = this.graphicEqualizers[i5];
        if (s2.b < s2.d) {
            ds2.push(s2);
        }
    }
    this.graphicEqualizers = ds2;
    for (var i = 0; i < this.maxGraphicEqualizers; i++) {
        this.graphicEqualizersArr[i] = 0;
    }
    for (var i2 = 0; i2 < this.graphicEqualizers.length; i2++) {
        var o = this.graphicEqualizers[i2];
        o.b = this.currentTime - o.s;
        if (o.b > (o.d - 0.2)) {
            o.c = 1 - ((o.b - (o.d - 0.2)) / 0.2);
        } else {
            o.c = 1;
        }
        this.graphicEqualizersArr[Math.round((o.pitch / 127) * this.maxGraphicEqualizers)] += Math.max(0, (o.c * o.volume));
    }
    for (var i2 = 0; i2 < this.bounces.length; i2++) {
        var obj = this.bounces[i2];
        if (obj.y == 0) {
            var speed = (this.totalVolume * Math.random()) * (360 / 8);
            var angle = (Math.random() * 9) - 4.5;
            obj.vx = speed * Math.sin(angle * Math.PI / 180);
            obj.vy = speed * Math.cos(angle * Math.PI / 180);
        }
        obj.x += obj.vx * gdfgd;
        if (obj.x < 0 || obj.x > this.width) {
            obj.vx *= -1;
            obj.x += obj.vx * gdfgd;
        }
        obj.y += obj.vy * gdfgd;
        if (obj.y < 0) {
            obj.y = 0;
        }
        obj.vy -= gdfgd * 2;
    }
    this.totalVolume = 0;
    this._rotation += ((60 / 12) * Math.cos((this.currentTime * 8) * Math.PI / 180)) * gdfgd;
    this.ctx.clearRect(0, 0, this.width, this.height);
    if (this.visualisationType == 0) {
        this.ctx.globalAlpha = 1;
        for (var i2 = 0; i2 < this.maxGraphicEqualizers; i2++) {
            var o = this.graphicEqualizersArr[i2] / 127;
            var gh = o * (this.height / 3);
            this.ctx.fillStyle = "hsl(" + ((i2 / this.maxGraphicEqualizers) * 400) + ", 100%, 50%)";
            this.ctx.fillRect((i2 * (this.width / this.maxGraphicEqualizers)), this.height - gh, (this.width / this.maxGraphicEqualizers), gh);
        }
    } else if (this.visualisationType == 1) {
        var zoomC = Math.min(this.width, this.height) / 360;
        for (var i2 = 0; i2 < this.circles.length; i2++) {
            var o = this.circles[i2];
            this.ctx.save();
            this.ctx.translate((this.width / 2) + (o.x * zoomC), (this.height / 2) + (o.y * zoomC));
            this.ctx.fillStyle = o.color;
            this.ctx.globalAlpha = Math.min(((o.d - o.b) / o.d), 1);
            this.ctx.beginPath();
            this.ctx.arc(0, 0, Math.max(1, ((o.d / 80) * (o.volume * 2)) * ((o.d - o.b) / o.d)) * (zoomC * 0.5), 0, 2 * Math.PI);
            this.ctx.fill();
            this.ctx.restore();
        }
    } else {
        var radiusC = (Math.max(this.width, this.height) / 360) * 8;
        this.ctx.globalAlpha = 1;
        for (var i2 = 0; i2 < this.bounces.length; i2++) {
            var obj = this.bounces[i2];
            if (obj.y > (radiusC * 2)) {
                this.ctx.beginPath();
                this.ctx.fillStyle = obj.color;
                this.ctx.arc((obj.x / 360) * this.width, (this.height + (radiusC * 2)) - ((obj.y / 360) * this.height), radiusC, 0, 2 * Math.PI);
                this.ctx.fill();    
            }
        }
    }
}