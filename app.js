"use strict";
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/sdp/sdp.js
  var require_sdp = __commonJS({
    "node_modules/sdp/sdp.js"(exports, module) {
      "use strict";
      var SDPUtils2 = {};
      SDPUtils2.generateIdentifier = function() {
        return Math.random().toString(36).substring(2, 12);
      };
      SDPUtils2.localCName = SDPUtils2.generateIdentifier();
      SDPUtils2.splitLines = function(blob) {
        return blob.trim().split("\n").map((line) => line.trim());
      };
      SDPUtils2.splitSections = function(blob) {
        const parts = blob.split("\nm=");
        return parts.map((part, index) => (index > 0 ? "m=" + part : part).trim() + "\r\n");
      };
      SDPUtils2.getDescription = function(blob) {
        const sections = SDPUtils2.splitSections(blob);
        return sections && sections[0];
      };
      SDPUtils2.getMediaSections = function(blob) {
        const sections = SDPUtils2.splitSections(blob);
        sections.shift();
        return sections;
      };
      SDPUtils2.matchPrefix = function(blob, prefix) {
        return SDPUtils2.splitLines(blob).filter((line) => line.indexOf(prefix) === 0);
      };
      SDPUtils2.parseCandidate = function(line) {
        let parts;
        if (line.indexOf("a=candidate:") === 0) {
          parts = line.substring(12).split(" ");
        } else {
          parts = line.substring(10).split(" ");
        }
        const candidate = {
          foundation: parts[0],
          component: { 1: "rtp", 2: "rtcp" }[parts[1]] || parts[1],
          protocol: parts[2].toLowerCase(),
          priority: parseInt(parts[3], 10),
          ip: parts[4],
          address: parts[4],
          // address is an alias for ip.
          port: parseInt(parts[5], 10),
          // skip parts[6] == 'typ'
          type: parts[7]
        };
        for (let i = 8; i < parts.length; i += 2) {
          switch (parts[i]) {
            case "raddr":
              candidate.relatedAddress = parts[i + 1];
              break;
            case "rport":
              candidate.relatedPort = parseInt(parts[i + 1], 10);
              break;
            case "tcptype":
              candidate.tcpType = parts[i + 1];
              break;
            case "ufrag":
              candidate.ufrag = parts[i + 1];
              candidate.usernameFragment = parts[i + 1];
              break;
            default:
              if (candidate[parts[i]] === void 0) {
                candidate[parts[i]] = parts[i + 1];
              }
              break;
          }
        }
        return candidate;
      };
      SDPUtils2.writeCandidate = function(candidate) {
        const sdp2 = [];
        sdp2.push(candidate.foundation);
        const component = candidate.component;
        if (component === "rtp") {
          sdp2.push(1);
        } else if (component === "rtcp") {
          sdp2.push(2);
        } else {
          sdp2.push(component);
        }
        sdp2.push(candidate.protocol.toUpperCase());
        sdp2.push(candidate.priority);
        sdp2.push(candidate.address || candidate.ip);
        sdp2.push(candidate.port);
        const type = candidate.type;
        sdp2.push("typ");
        sdp2.push(type);
        if (type !== "host" && candidate.relatedAddress && candidate.relatedPort !== void 0) {
          sdp2.push("raddr");
          sdp2.push(candidate.relatedAddress);
          sdp2.push("rport");
          sdp2.push(candidate.relatedPort);
        }
        if (candidate.tcpType && candidate.protocol.toLowerCase() === "tcp") {
          sdp2.push("tcptype");
          sdp2.push(candidate.tcpType);
        }
        if (candidate.usernameFragment || candidate.ufrag) {
          sdp2.push("ufrag");
          sdp2.push(candidate.usernameFragment || candidate.ufrag);
        }
        return "candidate:" + sdp2.join(" ");
      };
      SDPUtils2.parseIceOptions = function(line) {
        return line.substring(14).split(" ");
      };
      SDPUtils2.parseRtpMap = function(line) {
        let parts = line.substring(9).split(" ");
        const parsed = {
          payloadType: parseInt(parts.shift(), 10)
          // was: id
        };
        parts = parts[0].split("/");
        parsed.name = parts[0];
        parsed.clockRate = parseInt(parts[1], 10);
        parsed.channels = parts.length === 3 ? parseInt(parts[2], 10) : 1;
        parsed.numChannels = parsed.channels;
        return parsed;
      };
      SDPUtils2.writeRtpMap = function(codec) {
        let pt = codec.payloadType;
        if (codec.preferredPayloadType !== void 0) {
          pt = codec.preferredPayloadType;
        }
        const channels = codec.channels || codec.numChannels || 1;
        return "a=rtpmap:" + pt + " " + codec.name + "/" + codec.clockRate + (channels !== 1 ? "/" + channels : "") + "\r\n";
      };
      SDPUtils2.parseExtmap = function(line) {
        const parts = line.substring(9).split(" ");
        return {
          id: parseInt(parts[0], 10),
          direction: parts[0].indexOf("/") > 0 ? parts[0].split("/")[1] : "sendrecv",
          uri: parts[1],
          attributes: parts.slice(2).join(" ")
        };
      };
      SDPUtils2.writeExtmap = function(headerExtension) {
        return "a=extmap:" + (headerExtension.id || headerExtension.preferredId) + (headerExtension.direction && headerExtension.direction !== "sendrecv" ? "/" + headerExtension.direction : "") + " " + headerExtension.uri + (headerExtension.attributes ? " " + headerExtension.attributes : "") + "\r\n";
      };
      SDPUtils2.parseFmtp = function(line) {
        const parsed = {};
        const parts = line.substring(line.indexOf(" ") + 1).split(";");
        for (let j = 0; j < parts.length; j++) {
          const [key, ...rest] = parts[j].trim().split("=");
          parsed[key.trim()] = rest.length ? rest.join("=") : void 0;
        }
        return parsed;
      };
      SDPUtils2.writeFmtp = function(codec) {
        let line = "";
        let pt = codec.payloadType;
        if (codec.preferredPayloadType !== void 0) {
          pt = codec.preferredPayloadType;
        }
        if (codec.parameters && Object.keys(codec.parameters).length) {
          const params = [];
          Object.keys(codec.parameters).forEach((param) => {
            if (codec.parameters[param] !== void 0) {
              params.push(param + "=" + codec.parameters[param]);
            } else {
              params.push(param);
            }
          });
          line += "a=fmtp:" + pt + " " + params.join(";") + "\r\n";
        }
        return line;
      };
      SDPUtils2.parseRtcpFb = function(line) {
        const parts = line.substring(line.indexOf(" ") + 1).split(" ");
        return {
          type: parts.shift(),
          parameter: parts.join(" ")
        };
      };
      SDPUtils2.writeRtcpFb = function(codec) {
        let lines = "";
        let pt = codec.payloadType;
        if (codec.preferredPayloadType !== void 0) {
          pt = codec.preferredPayloadType;
        }
        if (codec.rtcpFeedback && codec.rtcpFeedback.length) {
          codec.rtcpFeedback.forEach((fb) => {
            lines += "a=rtcp-fb:" + pt + " " + fb.type + (fb.parameter && fb.parameter.length ? " " + fb.parameter : "") + "\r\n";
          });
        }
        return lines;
      };
      SDPUtils2.parseSsrcMedia = function(line) {
        const sp = line.indexOf(" ");
        const parts = {
          ssrc: parseInt(line.substring(7, sp), 10)
        };
        const colon = line.indexOf(":", sp);
        if (colon > -1) {
          parts.attribute = line.substring(sp + 1, colon);
          parts.value = line.substring(colon + 1);
        } else {
          parts.attribute = line.substring(sp + 1);
        }
        return parts;
      };
      SDPUtils2.parseSsrcGroup = function(line) {
        const parts = line.substring(13).split(" ");
        return {
          semantics: parts.shift(),
          ssrcs: parts.map((ssrc) => parseInt(ssrc, 10))
        };
      };
      SDPUtils2.getMid = function(mediaSection) {
        const mid = SDPUtils2.matchPrefix(mediaSection, "a=mid:")[0];
        if (mid) {
          return mid.substring(6);
        }
      };
      SDPUtils2.parseFingerprint = function(line) {
        const parts = line.substring(14).split(" ");
        return {
          algorithm: parts[0].toLowerCase(),
          // algorithm is case-sensitive in Edge.
          value: parts[1].toUpperCase()
          // the definition is upper-case in RFC 4572.
        };
      };
      SDPUtils2.getDtlsParameters = function(mediaSection, sessionpart) {
        const lines = SDPUtils2.matchPrefix(
          mediaSection + sessionpart,
          "a=fingerprint:"
        );
        return {
          role: "auto",
          fingerprints: lines.map(SDPUtils2.parseFingerprint)
        };
      };
      SDPUtils2.writeDtlsParameters = function(params, setupType) {
        let sdp2 = "a=setup:" + setupType + "\r\n";
        params.fingerprints.forEach((fp) => {
          sdp2 += "a=fingerprint:" + fp.algorithm + " " + fp.value + "\r\n";
        });
        return sdp2;
      };
      SDPUtils2.parseCryptoLine = function(line) {
        const parts = line.substring(9).split(" ");
        return {
          tag: parseInt(parts[0], 10),
          cryptoSuite: parts[1],
          keyParams: parts[2],
          sessionParams: parts.slice(3)
        };
      };
      SDPUtils2.writeCryptoLine = function(parameters) {
        return "a=crypto:" + parameters.tag + " " + parameters.cryptoSuite + " " + (typeof parameters.keyParams === "object" ? SDPUtils2.writeCryptoKeyParams(parameters.keyParams) : parameters.keyParams) + (parameters.sessionParams ? " " + parameters.sessionParams.join(" ") : "") + "\r\n";
      };
      SDPUtils2.parseCryptoKeyParams = function(keyParams) {
        if (keyParams.indexOf("inline:") !== 0) {
          return null;
        }
        const parts = keyParams.substring(7).split("|");
        return {
          keyMethod: "inline",
          keySalt: parts[0],
          lifeTime: parts[1],
          mkiValue: parts[2] ? parts[2].split(":")[0] : void 0,
          mkiLength: parts[2] ? parts[2].split(":")[1] : void 0
        };
      };
      SDPUtils2.writeCryptoKeyParams = function(keyParams) {
        return keyParams.keyMethod + ":" + keyParams.keySalt + (keyParams.lifeTime ? "|" + keyParams.lifeTime : "") + (keyParams.mkiValue && keyParams.mkiLength ? "|" + keyParams.mkiValue + ":" + keyParams.mkiLength : "");
      };
      SDPUtils2.getCryptoParameters = function(mediaSection, sessionpart) {
        const lines = SDPUtils2.matchPrefix(
          mediaSection + sessionpart,
          "a=crypto:"
        );
        return lines.map(SDPUtils2.parseCryptoLine);
      };
      SDPUtils2.getIceParameters = function(mediaSection, sessionpart) {
        const ufrag = SDPUtils2.matchPrefix(
          mediaSection + sessionpart,
          "a=ice-ufrag:"
        )[0];
        const pwd = SDPUtils2.matchPrefix(
          mediaSection + sessionpart,
          "a=ice-pwd:"
        )[0];
        if (!(ufrag && pwd)) {
          return null;
        }
        return {
          usernameFragment: ufrag.substring(12),
          password: pwd.substring(10)
        };
      };
      SDPUtils2.writeIceParameters = function(params) {
        let sdp2 = "a=ice-ufrag:" + params.usernameFragment + "\r\na=ice-pwd:" + params.password + "\r\n";
        if (params.iceLite) {
          sdp2 += "a=ice-lite\r\n";
        }
        return sdp2;
      };
      SDPUtils2.parseRtpParameters = function(mediaSection) {
        const description = {
          codecs: [],
          headerExtensions: [],
          fecMechanisms: [],
          rtcp: []
        };
        const lines = SDPUtils2.splitLines(mediaSection);
        const mline = lines[0].split(" ");
        description.profile = mline[2];
        for (let i = 3; i < mline.length; i++) {
          const pt = mline[i];
          const rtpmapline = SDPUtils2.matchPrefix(
            mediaSection,
            "a=rtpmap:" + pt + " "
          )[0];
          if (rtpmapline) {
            const codec = SDPUtils2.parseRtpMap(rtpmapline);
            const fmtps = SDPUtils2.matchPrefix(
              mediaSection,
              "a=fmtp:" + pt + " "
            );
            codec.parameters = fmtps.length ? SDPUtils2.parseFmtp(fmtps[0]) : {};
            codec.rtcpFeedback = SDPUtils2.matchPrefix(
              mediaSection,
              "a=rtcp-fb:" + pt + " "
            ).map(SDPUtils2.parseRtcpFb);
            description.codecs.push(codec);
            switch (codec.name.toUpperCase()) {
              case "RED":
              case "ULPFEC":
                description.fecMechanisms.push(codec.name.toUpperCase());
                break;
              default:
                break;
            }
          }
        }
        SDPUtils2.matchPrefix(mediaSection, "a=extmap:").forEach((line) => {
          description.headerExtensions.push(SDPUtils2.parseExtmap(line));
        });
        const wildcardRtcpFb = SDPUtils2.matchPrefix(mediaSection, "a=rtcp-fb:* ").map(SDPUtils2.parseRtcpFb);
        description.codecs.forEach((codec) => {
          wildcardRtcpFb.forEach((fb) => {
            const duplicate = codec.rtcpFeedback.find((existingFeedback) => {
              return existingFeedback.type === fb.type && existingFeedback.parameter === fb.parameter;
            });
            if (!duplicate) {
              codec.rtcpFeedback.push(fb);
            }
          });
        });
        return description;
      };
      SDPUtils2.writeRtpDescription = function(kind, caps) {
        let sdp2 = "";
        sdp2 += "m=" + kind + " ";
        sdp2 += caps.codecs.length > 0 ? "9" : "0";
        sdp2 += " " + (caps.profile || "UDP/TLS/RTP/SAVPF") + " ";
        sdp2 += caps.codecs.map((codec) => {
          if (codec.preferredPayloadType !== void 0) {
            return codec.preferredPayloadType;
          }
          return codec.payloadType;
        }).join(" ") + "\r\n";
        sdp2 += "c=IN IP4 0.0.0.0\r\n";
        sdp2 += "a=rtcp:9 IN IP4 0.0.0.0\r\n";
        caps.codecs.forEach((codec) => {
          sdp2 += SDPUtils2.writeRtpMap(codec);
          sdp2 += SDPUtils2.writeFmtp(codec);
          sdp2 += SDPUtils2.writeRtcpFb(codec);
        });
        let maxptime = 0;
        caps.codecs.forEach((codec) => {
          if (codec.maxptime > maxptime) {
            maxptime = codec.maxptime;
          }
        });
        if (maxptime > 0) {
          sdp2 += "a=maxptime:" + maxptime + "\r\n";
        }
        if (caps.headerExtensions) {
          caps.headerExtensions.forEach((extension) => {
            sdp2 += SDPUtils2.writeExtmap(extension);
          });
        }
        return sdp2;
      };
      SDPUtils2.parseRtpEncodingParameters = function(mediaSection) {
        const encodingParameters = [];
        const description = SDPUtils2.parseRtpParameters(mediaSection);
        const hasRed = description.fecMechanisms.indexOf("RED") !== -1;
        const hasUlpfec = description.fecMechanisms.indexOf("ULPFEC") !== -1;
        const ssrcs = SDPUtils2.matchPrefix(mediaSection, "a=ssrc:").map((line) => SDPUtils2.parseSsrcMedia(line)).filter((parts) => parts.attribute === "cname");
        const primarySsrc = ssrcs.length > 0 && ssrcs[0].ssrc;
        let secondarySsrc;
        const flows = SDPUtils2.matchPrefix(mediaSection, "a=ssrc-group:FID").map((line) => {
          const parts = line.substring(17).split(" ");
          return parts.map((part) => parseInt(part, 10));
        });
        if (flows.length > 0 && flows[0].length > 1 && flows[0][0] === primarySsrc) {
          secondarySsrc = flows[0][1];
        }
        description.codecs.forEach((codec) => {
          if (codec.name.toUpperCase() === "RTX" && codec.parameters.apt) {
            let encParam = {
              ssrc: primarySsrc,
              codecPayloadType: parseInt(codec.parameters.apt, 10)
            };
            if (primarySsrc && secondarySsrc) {
              encParam.rtx = { ssrc: secondarySsrc };
            }
            encodingParameters.push(encParam);
            if (hasRed) {
              encParam = JSON.parse(JSON.stringify(encParam));
              encParam.fec = {
                ssrc: primarySsrc,
                mechanism: hasUlpfec ? "red+ulpfec" : "red"
              };
              encodingParameters.push(encParam);
            }
          }
        });
        if (encodingParameters.length === 0 && primarySsrc) {
          encodingParameters.push({
            ssrc: primarySsrc
          });
        }
        let bandwidth = SDPUtils2.matchPrefix(mediaSection, "b=");
        if (bandwidth.length) {
          if (bandwidth[0].indexOf("b=TIAS:") === 0) {
            bandwidth = parseInt(bandwidth[0].substring(7), 10);
          } else if (bandwidth[0].indexOf("b=AS:") === 0) {
            bandwidth = parseInt(bandwidth[0].substring(5), 10) * 1e3 * 0.95 - 50 * 40 * 8;
          } else {
            bandwidth = void 0;
          }
          encodingParameters.forEach((params) => {
            params.maxBitrate = bandwidth;
          });
        }
        return encodingParameters;
      };
      SDPUtils2.parseRtcpParameters = function(mediaSection) {
        const rtcpParameters = {};
        const remoteSsrc = SDPUtils2.matchPrefix(mediaSection, "a=ssrc:").map((line) => SDPUtils2.parseSsrcMedia(line)).filter((obj) => obj.attribute === "cname")[0];
        if (remoteSsrc) {
          rtcpParameters.cname = remoteSsrc.value;
          rtcpParameters.ssrc = remoteSsrc.ssrc;
        }
        const rsize = SDPUtils2.matchPrefix(mediaSection, "a=rtcp-rsize");
        rtcpParameters.reducedSize = rsize.length > 0;
        rtcpParameters.compound = rsize.length === 0;
        const mux = SDPUtils2.matchPrefix(mediaSection, "a=rtcp-mux");
        rtcpParameters.mux = mux.length > 0;
        return rtcpParameters;
      };
      SDPUtils2.writeRtcpParameters = function(rtcpParameters) {
        let sdp2 = "";
        if (rtcpParameters.reducedSize) {
          sdp2 += "a=rtcp-rsize\r\n";
        }
        if (rtcpParameters.mux) {
          sdp2 += "a=rtcp-mux\r\n";
        }
        if (rtcpParameters.ssrc !== void 0 && rtcpParameters.cname) {
          sdp2 += "a=ssrc:" + rtcpParameters.ssrc + " cname:" + rtcpParameters.cname + "\r\n";
        }
        return sdp2;
      };
      SDPUtils2.parseMsid = function(mediaSection) {
        let parts;
        const spec = SDPUtils2.matchPrefix(mediaSection, "a=msid:");
        if (spec.length === 1) {
          parts = spec[0].substring(7).split(" ");
          return { stream: parts[0], track: parts[1] };
        }
        const planB = SDPUtils2.matchPrefix(mediaSection, "a=ssrc:").map((line) => SDPUtils2.parseSsrcMedia(line)).filter((msidParts) => msidParts.attribute === "msid");
        if (planB.length > 0) {
          parts = planB[0].value.split(" ");
          return { stream: parts[0], track: parts[1] };
        }
      };
      SDPUtils2.parseSctpDescription = function(mediaSection) {
        const mline = SDPUtils2.parseMLine(mediaSection);
        const maxSizeLine = SDPUtils2.matchPrefix(mediaSection, "a=max-message-size:");
        let maxMessageSize;
        if (maxSizeLine.length > 0) {
          maxMessageSize = parseInt(maxSizeLine[0].substring(19), 10);
        }
        if (isNaN(maxMessageSize)) {
          maxMessageSize = 65536;
        }
        const sctpPort = SDPUtils2.matchPrefix(mediaSection, "a=sctp-port:");
        if (sctpPort.length > 0) {
          return {
            port: parseInt(sctpPort[0].substring(12), 10),
            protocol: mline.fmt,
            maxMessageSize
          };
        }
        const sctpMapLines = SDPUtils2.matchPrefix(mediaSection, "a=sctpmap:");
        if (sctpMapLines.length > 0) {
          const parts = sctpMapLines[0].substring(10).split(" ");
          return {
            port: parseInt(parts[0], 10),
            protocol: parts[1],
            maxMessageSize
          };
        }
      };
      SDPUtils2.writeSctpDescription = function(media, sctp) {
        let output = [];
        if (media.protocol !== "DTLS/SCTP") {
          output = [
            "m=" + media.kind + " 9 " + media.protocol + " " + sctp.protocol + "\r\n",
            "c=IN IP4 0.0.0.0\r\n",
            "a=sctp-port:" + sctp.port + "\r\n"
          ];
        } else {
          output = [
            "m=" + media.kind + " 9 " + media.protocol + " " + sctp.port + "\r\n",
            "c=IN IP4 0.0.0.0\r\n",
            "a=sctpmap:" + sctp.port + " " + sctp.protocol + " 65535\r\n"
          ];
        }
        if (sctp.maxMessageSize !== void 0) {
          output.push("a=max-message-size:" + sctp.maxMessageSize + "\r\n");
        }
        return output.join("");
      };
      SDPUtils2.generateSessionId = function() {
        return Math.random().toString().substr(2, 22);
      };
      SDPUtils2.writeSessionBoilerplate = function(sessId, sessVer, sessUser) {
        let sessionId;
        const version = sessVer !== void 0 ? sessVer : 2;
        if (sessId) {
          sessionId = sessId;
        } else {
          sessionId = SDPUtils2.generateSessionId();
        }
        const user = sessUser || "thisisadapterortc";
        return "v=0\r\no=" + user + " " + sessionId + " " + version + " IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\n";
      };
      SDPUtils2.getDirection = function(mediaSection, sessionpart) {
        const lines = SDPUtils2.splitLines(mediaSection);
        for (let i = 0; i < lines.length; i++) {
          switch (lines[i]) {
            case "a=sendrecv":
            case "a=sendonly":
            case "a=recvonly":
            case "a=inactive":
              return lines[i].substring(2);
            default:
          }
        }
        if (sessionpart) {
          return SDPUtils2.getDirection(sessionpart);
        }
        return "sendrecv";
      };
      SDPUtils2.getKind = function(mediaSection) {
        const lines = SDPUtils2.splitLines(mediaSection);
        const mline = lines[0].split(" ");
        return mline[0].substring(2);
      };
      SDPUtils2.isRejected = function(mediaSection) {
        return mediaSection.split(" ", 2)[1] === "0";
      };
      SDPUtils2.parseMLine = function(mediaSection) {
        const lines = SDPUtils2.splitLines(mediaSection);
        const parts = lines[0].substring(2).split(" ");
        return {
          kind: parts[0],
          port: parseInt(parts[1], 10),
          protocol: parts[2],
          fmt: parts.slice(3).join(" ")
        };
      };
      SDPUtils2.parseOLine = function(mediaSection) {
        const line = SDPUtils2.matchPrefix(mediaSection, "o=")[0];
        const parts = line.substring(2).split(" ");
        return {
          username: parts[0],
          sessionId: parts[1],
          sessionVersion: parseInt(parts[2], 10),
          netType: parts[3],
          addressType: parts[4],
          address: parts[5]
        };
      };
      SDPUtils2.isValidSDP = function(blob) {
        if (typeof blob !== "string" || blob.length === 0) {
          return false;
        }
        const lines = SDPUtils2.splitLines(blob);
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].length < 2 || lines[i].charAt(1) !== "=") {
            return false;
          }
        }
        return true;
      };
      if (typeof module === "object") {
        module.exports = SDPUtils2;
      }
    }
  });

  // src/config.ts
  var BLOCK = { L: 3, W: 1, H: 0.6, GAP: 8e-3, JITTER: 8e-3, MASS: 1 };
  var LEVELS = 18;
  var PHYSICS = {
    gravity: -30,
    step: 1 / 120,
    friction: 0.55,
    tableFriction: 0.8,
    restitution: 0.02,
    pulledFriction: 0.14,
    // balok yang sedang ditarik dibuat lebih licin
    linearDamping: 0.05,
    angularDamping: 0.15
  };
  var RULES = {
    dropLimit: 0.45,
    // balok yang baru ditaruh turun sejauh ini = terpeleset dari puncak
    collapseDrop: 1.15,
    // turun sejauh ini (±2 lantai) dihitung jatuh
    collapseCount: 4,
    // sebanyak ini jatuh sekaligus = menara roboh
    looseRadius: 2.9,
    // sejauh ini dari sumbu menara = tercecer
    freeDistance: 2.95,
    // jarak tarik sampai balok bebas
    commitDistance: 1.2
    // setelah ditarik sejauh ini, giliran terkunci pada balok itu
  };
  var HUMAN_PULL_SPEED = 4;
  var BOT = {
    easy: { label: "Easy", speed: 2.6, think: 1, blunder: 0.18 },
    normal: { label: "Normal", speed: 1.8, think: 1.6, blunder: 0.04 },
    hard: { label: "Hard", speed: 1.5, think: 1.2, blunder: 0 }
  };
  var BOT_NAMES = ["Raka", "Sinta", "Bimo", "Dewi", "Arya", "Laras", "Galih"];
  var DICE_RULE = {
    count: 4,
    offsets: [-3, 18, 39],
    targets(sum) {
      return this.offsets.map((o) => sum + o).filter((n) => n >= 1 && n <= 54);
    }
  };
  var FLICK = { min: 11, max: 16, exitMin: 3, exitMax: 7, friction: 0.02, chargeSeconds: 0.8 };
  var BOT_FLICK = { easy: 0.2, normal: 0.45, hard: 0.55 };

  // src/physics.ts
  var PhysicsManager = class {
    constructor(scene) {
      this.scene = scene;
    }
    scene;
    hk;
    plugin;
    engine;
    onImpact = () => {
    };
    async init() {
      const bin = Uint8Array.from(atob(window.HAVOK_WASM_B64), (c) => c.charCodeAt(0));
      this.hk = await HavokPhysics({ wasmBinary: bin.buffer });
      this.plugin = new BABYLON.HavokPlugin(true, this.hk);
      this.scene.enablePhysics(new BABYLON.Vector3(0, PHYSICS.gravity, 0), this.plugin);
      this.scene.physicsEnabled = false;
      this.engine = this.scene.getPhysicsEngine();
      this.plugin.onCollisionObservable.add((e) => {
        if (e.type === "COLLISION_STARTED" && e.impulse > 0.6) this.onImpact(Math.min(1, e.impulse / 9));
      });
    }
    step() {
      this.engine._step(PHYSICS.step);
    }
    addStaticBox(mesh) {
      return new BABYLON.PhysicsAggregate(
        mesh,
        BABYLON.PhysicsShapeType.BOX,
        { mass: 0, friction: PHYSICS.tableFriction, restitution: 0.02 },
        this.scene
      );
    }
    addBlock(mesh, height) {
      const body = new BABYLON.PhysicsBody(mesh, BABYLON.PhysicsMotionType.DYNAMIC, false, this.scene);
      const shape = new BABYLON.PhysicsShapeBox(
        BABYLON.Vector3.Zero(),
        BABYLON.Quaternion.Identity(),
        new BABYLON.Vector3(BLOCK.L, height, BLOCK.W),
        this.scene
      );
      shape.material = { friction: PHYSICS.friction, staticFriction: PHYSICS.friction, restitution: PHYSICS.restitution };
      body.shape = shape;
      body.setMassProperties({ mass: BLOCK.MASS });
      body.setLinearDamping(PHYSICS.linearDamping);
      body.setAngularDamping(PHYSICS.angularDamping);
      body.setCollisionCallbackEnabled(true);
      return body;
    }
    setFriction(body, f) {
      body.shape.material = { friction: f, staticFriction: f, restitution: PHYSICS.restitution };
    }
  };

  // src/textures.ts
  var seed = 7;
  var rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function canvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  function tex(scene, c) {
    const t = new BABYLON.DynamicTexture("t", c, scene, true);
    t.update(true);
    t.anisotropicFilteringLevel = 8;
    return t;
  }
  function grain(g, x, y, w, h, base, n, alpha) {
    g.fillStyle = `rgb(${base})`;
    g.fillRect(x, y, w, h);
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    for (let i = 0; i < n; i++) {
      const yy = y + rnd() * h, amp = rnd() * 5, f = 4e-3 + rnd() * 0.012, p = rnd() * 6;
      g.strokeStyle = rnd() < 0.75 ? `rgba(150,96,48,${alpha * rnd()})` : `rgba(255,238,205,${alpha * rnd()})`;
      g.lineWidth = 0.6 + rnd() * 3;
      g.beginPath();
      for (let xx = x; xx <= x + w; xx += 12) g.lineTo(xx, yy + Math.sin(xx * f + p) * amp);
      g.stroke();
    }
    for (let i = 0; i < w * h / 90; i++) {
      g.fillStyle = `rgba(110,70,35,${rnd() * 0.12})`;
      g.fillRect(x + rnd() * w, y + rnd() * h, 2, 1);
    }
    g.restore();
  }
  function blockTexture(scene, tone) {
    const c = canvas(768, 256), g = c.getContext("2d");
    const bases = [[226, 190, 140], [219, 180, 128], [232, 199, 152], [212, 171, 118], [228, 186, 132], [222, 192, 148]];
    const b = bases[tone % bases.length];
    grain(g, 0, 0, 768, 192, b, 46, 0.42);
    if (rnd() < 0.5) {
      const x = 80 + rnd() * 600, y = 30 + rnd() * 130;
      const r = g.createRadialGradient(x, y, 1, x, y, 11);
      r.addColorStop(0, "rgba(120,75,35,.55)");
      r.addColorStop(1, "rgba(120,75,35,0)");
      g.fillStyle = r;
      g.fillRect(x - 14, y - 14, 28, 28);
    }
    g.fillStyle = `rgb(${b.map((v) => v - 22)})`;
    g.fillRect(0, 192, 768, 64);
    g.save();
    g.beginPath();
    g.rect(0, 192, 768, 64);
    g.clip();
    const cx = rnd() * 768, cy = 270 + rnd() * 90;
    for (let r = 10; r < 900; r += 5 + rnd() * 9) {
      g.strokeStyle = `rgba(125,80,40,${0.2 + rnd() * 0.35})`;
      g.lineWidth = 1 + rnd() * 2.5;
      g.beginPath();
      g.ellipse(cx, cy, r * 1.6, r, 0, 0, 7);
      g.stroke();
    }
    g.restore();
    return tex(scene, c);
  }
  function tableTexture(scene) {
    const c = canvas(1024, 1024), g = c.getContext("2d");
    for (let i = 0; i < 6; i++) {
      const t = rnd() * 18;
      grain(g, 0, i * 171, 1024, 171, [118 + t, 76 + t * 0.7, 48 + t * 0.4], 55, 0.32);
      g.fillStyle = "rgba(35,18,8,.75)";
      g.fillRect(0, i * 171, 1024, 3);
    }
    return tex(scene, c);
  }
  function numberAtlas(scene) {
    const c = canvas(1024, 896), g = c.getContext("2d");
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = "700 84px Georgia, serif";
    g.fillStyle = "rgba(32,18,8,.92)";
    for (let n = 1; n <= 54; n++) {
      const i = n - 1;
      g.fillText(String(n), i % 8 * 128 + 64, Math.floor(i / 8) * 128 + 68);
    }
    const t = tex(scene, c);
    t.hasAlpha = true;
    return t;
  }

  // src/blocks.ts
  var V = () => BABYLON.Vector3;
  function roundedBox(name, sx, sy, sz, r, uOff, scene) {
    const pos = [], nor = [], uv = [], idx = [];
    const h = [sx / 2, sy / 2, sz / 2];
    const axis = (a) => {
      const e = h[a];
      return [-e, -e + r * 0.35, -e + r, e - r, e - r * 0.35, e];
    };
    for (let n = 0; n < 3; n++) for (const s of [-1, 1]) {
      const u = n === 0 ? 2 : 0, v = n === 1 ? 2 : 1;
      const us = axis(u), vs = axis(v), base = pos.length / 3;
      for (const b of vs) for (const a of us) {
        const p = [0, 0, 0];
        p[n] = s * h[n];
        p[u] = a;
        p[v] = b;
        const inner = p.map((q, i) => Math.max(-h[i] + r, Math.min(h[i] - r, q)));
        const d = p.map((q, i) => q - inner[i]), len = Math.hypot(d[0], d[1], d[2]);
        const nn = d.map((q) => q / len);
        pos.push(...inner.map((q, i) => q + nn[i] * r));
        nor.push(...nn);
        const fu = (a + h[u]) / (2 * h[u]), fv = (b + h[v]) / (2 * h[v]);
        if (n === 0) uv.push(uOff + fu * 0.3, fv * 0.24);
        else uv.push(fu * 0.96 + 0.02, 0.26 + (s > 0 ? fv : 1 - fv) * 0.72);
      }
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) {
        const a = base + j * 6 + i, b = a + 1, c = a + 6, d = c + 1;
        const flip = (n === 2 ? s : -s) > 0;
        if (flip) idx.push(a, c, b, b, c, d);
        else idx.push(a, b, c, b, d, c);
      }
    }
    const mesh = new BABYLON.Mesh(name, scene), vd = new BABYLON.VertexData();
    Object.assign(vd, { positions: pos, normals: nor, uvs: uv, indices: idx });
    vd.applyToMesh(mesh);
    return mesh;
  }
  var BlockManager = class {
    constructor(scene, physics) {
      this.scene = scene;
      this.physics = physics;
      for (let i = 0; i < 6; i++) {
        const m = new BABYLON.StandardMaterial("wood" + i, scene);
        m.diffuseTexture = blockTexture(scene, i);
        m.specularColor = new BABYLON.Color3(0.16, 0.13, 0.09);
        m.specularPower = 40;
        m.emissiveColor = new BABYLON.Color3(0.09, 0.07, 0.045);
        this.mats.push(m);
      }
      const nm = new BABYLON.StandardMaterial("num", scene);
      nm.diffuseTexture = numberAtlas(scene);
      nm.useAlphaFromDiffuseTexture = true;
      nm.specularColor = BABYLON.Color3.Black();
      nm.zOffset = -2;
      this.numMat = nm;
    }
    scene;
    physics;
    blocks = [];
    layers = [];
    mats = [];
    numMat;
    dispose() {
      for (const b of this.blocks) {
        b.body.shape.dispose();
        b.body.dispose();
        b.mesh.dispose();
      }
      this.blocks = [];
      this.layers = [];
    }
    build(mode, jitter = true) {
      this.dispose();
      const { L, W, H: H2, GAP } = BLOCK;
      for (let level = 0; level < LEVELS; level++) {
        const row = [];
        for (let slot = 0; slot < 3; slot++) {
          const id = this.blocks.length;
          const height = H2 * (1 - (jitter ? Math.random() * BLOCK.JITTER : 0));
          const mesh = roundedBox("b" + id, L, height, W, 0.045, rnd() * 0.65, this.scene);
          mesh.material = this.mats[Math.floor(rnd() * this.mats.length)];
          mesh.receiveShadows = true;
          mesh.metadata = { blockId: id };
          const along = level % 2 === 0;
          const off = (slot - 1) * (W + GAP);
          mesh.position = new (V())(along ? 0 : off, level * H2 + height / 2, along ? off : 0);
          mesh.rotationQuaternion = BABYLON.Quaternion.RotationYawPitchRoll(along ? 0 : Math.PI / 2, 0, 0);
          const number = (LEVELS - 1 - level) * 3 + slot + 1;
          if (mode === "number") this.addNumbers(mesh, number, L);
          const body = this.physics.addBlock(mesh, height);
          this.blocks.push({ id, number, mesh, body, height, level, slot, ref: mesh.position.clone() });
          row.push(id);
        }
        this.layers.push(row);
      }
    }
    addNumbers(parent, n, L) {
      const i = n - 1, u0 = i % 8 / 8, v1 = 1 - Math.floor(i / 8) / 7, u1 = u0 + 1 / 8, v0 = v1 - 1 / 7;
      for (const s of [-1, 1]) {
        const p = BABYLON.MeshBuilder.CreatePlane("n", { width: 0.62, height: 0.56, updatable: true }, this.scene);
        p.setVerticesData(BABYLON.VertexBuffer.UVKind, [u0, v0, u1, v0, u1, v1, u0, v1]);
        p.parent = parent;
        p.position.x = s * (L / 2 + 2e-3);
        p.rotation.y = -s * Math.PI / 2;
        p.material = this.numMat;
        p.isPickable = false;
      }
    }
    /** Sumbu panjang balok di dunia (mendatar). */
    axisOf(b) {
      const m = b.mesh.computeWorldMatrix(true);
      const a = BABYLON.Vector3.TransformNormal(new (V())(1, 0, 0), m);
      a.y = 0;
      return a.normalize();
    }
    topY() {
      return this.blocks.reduce((t, b) => Math.max(t, b.mesh.position.y), 0) + BLOCK.H / 2;
    }
    maxSpeed(skip = -1) {
      let lin = 0, ang = 0;
      const v = new (V())();
      for (const b of this.blocks) {
        if (b.id === skip || b.mesh.position.y < -3) continue;
        b.body.getLinearVelocityToRef(v);
        lin = Math.max(lin, v.length());
        b.body.getAngularVelocityToRef(v);
        ang = Math.max(ang, v.length());
      }
      return { lin, ang };
    }
    snapshotRefs() {
      for (const b of this.blocks) b.ref.copyFrom(b.mesh.position);
    }
  };

  // src/mesh.ts
  function litMaterial(scene, name = "props") {
    let m = scene.getMaterialByName(name);
    if (m) return m;
    m = new BABYLON.StandardMaterial(name, scene);
    m.diffuseColor = new BABYLON.Color3(0.82, 0.82, 0.82);
    m.emissiveColor = new BABYLON.Color3(0.24, 0.23, 0.22);
    m.specularColor = new BABYLON.Color3(0.22, 0.21, 0.2);
    m.specularPower = 48;
    return m;
  }
  function colored(scene, pos, ind, color) {
    const c = BABYLON.Color3.FromHexString(color), n = [], col = [];
    for (let i = 0; i < pos.length / 3; i++) col.push(c.r, c.g, c.b, 1);
    BABYLON.VertexData.ComputeNormals(pos, ind, n);
    const m = new BABYLON.Mesh("m", scene), v = new BABYLON.VertexData();
    v.positions = pos;
    v.indices = ind;
    v.normals = n;
    v.colors = col;
    v.uvs = new Array(pos.length / 3 * 2).fill(0);
    v.applyToMesh(m);
    m.isPickable = false;
    return m;
  }
  function paintMesh(m, color) {
    const c = BABYLON.Color3.FromHexString(color), a = [];
    for (let i = 0; i < m.getTotalVertices(); i++) a.push(c.r, c.g, c.b, 1);
    m.setVerticesData(BABYLON.VertexBuffer.ColorKind, a);
    m.isPickable = false;
    return m;
  }
  function rr(cx, cy, w, h, r = 0.5) {
    const rs = Array.isArray(r) ? r : [r, r, r, r], out = [];
    const corners = [[-1, -1, Math.PI], [1, -1, Math.PI * 1.5], [1, 1, 0], [-1, 1, Math.PI / 2]];
    corners.forEach(([sx, sy, a0], i) => {
      const rad = Math.max(0.02, Math.min(rs[i], w / 2, h / 2)), ox = cx + sx * (w / 2 - rad), oy = cy + sy * (h / 2 - rad);
      for (let k = 0; k <= 5; k++) {
        const a = a0 + k / 5 * Math.PI / 2;
        out.push([ox + Math.cos(a) * rad, oy + Math.sin(a) * rad]);
      }
    });
    return out;
  }
  function slab(scene, outline, z0, z1, color, bevel = 0.2) {
    const n = outline.length, cx = outline.reduce((s, p) => s + p[0], 0) / n, cy = outline.reduce((s, p) => s + p[1], 0) / n;
    const b = Math.min(bevel, (z1 - z0) / 2);
    const inset = outline.map(([x, y]) => {
      const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1, k = Math.max(0, l - b) / l;
      return [cx + dx * k, cy + dy * k];
    });
    const pos = [], ind = [];
    const ring = (pts, z) => {
      const s = pos.length / 3;
      for (const [x, y] of pts) pos.push(x, y, z);
      return s;
    };
    const band2 = (a3, c3) => {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        ind.push(a3 + i, c3 + j, c3 + i, a3 + i, a3 + j, c3 + j);
      }
    };
    const capFace = (s, z, front) => {
      const m2 = pos.length / 3;
      pos.push(cx, cy, z);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        if (front) ind.push(m2, s + j, s + i);
        else ind.push(m2, s + i, s + j);
      }
    };
    const a = ring(inset, z0), a2 = ring(outline, z0 + b), c2 = ring(outline, z1 - b), c = ring(inset, z1);
    band2(a, a2);
    band2(a2, c2);
    band2(c2, c);
    capFace(ring(inset, z0), z0, true);
    capFace(ring(inset, z1), z1, false);
    const m = colored(scene, pos, ind, color);
    orient(m);
    return m;
  }
  function orient(m) {
    const p = m.getVerticesData(BABYLON.VertexBuffer.PositionKind), ind = m.getIndices(), n = [];
    BABYLON.VertexData.ComputeNormals(p, ind, n);
    const c = [0, 0, 0];
    for (let i = 0; i < p.length; i++) c[i % 3] += p[i] / (p.length / 3);
    let out = 0;
    for (let i = 0; i < p.length; i++) out += n[i] * (p[i] - c[i % 3]);
    if (out < 0) {
      for (let i = 0; i < ind.length; i += 3) {
        const t = ind[i + 1];
        ind[i + 1] = ind[i + 2];
        ind[i + 2] = t;
      }
      BABYLON.VertexData.ComputeNormals(p, ind, n);
      m.setIndices(ind);
    }
    m.setVerticesData(BABYLON.VertexBuffer.NormalKind, n);
  }
  function merge(parts, material, parent) {
    const m = BABYLON.Mesh.MergeMeshes(parts, true, true);
    m.material = material;
    m.isPickable = false;
    if (parent) m.parent = parent;
    return m;
  }
  function umbrellaParts(scene, color, top, cx, cz, hand) {
    const N = 8, R = 6.6, H2 = 3.1, SEG = 6, RING = 6, parts = [];
    const c = BABYLON.Color3.FromHexString(color), alt = BABYLON.Color3.Lerp(c, new BABYLON.Color3(1, 0.97, 0.9), 0.62).toHexString();
    const point = (a, t, sag, lift) => {
      const r = R * Math.sin(t * Math.PI / 2 * 0.94), drop = H2 * (1 - Math.cos(t * Math.PI / 2 * 0.94)) / (1 - Math.cos(Math.PI / 2 * 0.94));
      return [cx + Math.cos(a) * r, top - drop + sag * t * t + lift, cz + Math.sin(a) * r];
    };
    for (let s = 0; s < N; s++) for (const under of [false, true]) {
      const pos = [], ind = [];
      for (let j = 0; j <= RING; j++) for (let i = 0; i <= SEG; i++) {
        const u = i / SEG, t = j / RING, a = (s + u) / N * Math.PI * 2;
        pos.push(...point(a, t * (1 - 0.06 * Math.sin(u * Math.PI) * t * t), Math.sin(u * Math.PI) * 0.6, under ? -0.14 : 0));
      }
      for (let j = 0; j < RING; j++) for (let i = 0; i < SEG; i++) {
        const a = j * (SEG + 1) + i, b = a + SEG + 1;
        if (under) ind.push(a, b + 1, a + 1, a, b, b + 1);
        else ind.push(a, a + 1, b + 1, a, b + 1, b);
      }
      const m = colored(scene, pos, ind, s % 2 ? alt : color);
      const n = m.getVerticesData(BABYLON.VertexBuffer.NormalKind);
      let up = 0;
      for (let i = 1; i < n.length; i += 3) up += n[i];
      if (up < 0 !== under) m.flipFaces(true);
      parts.push(m);
    }
    const tube2 = (path, radius, col) => paintMesh(BABYLON.MeshBuilder.CreateTube("t", { path: path.map((p) => new BABYLON.Vector3(...p)), radius, tessellation: 6, cap: 3 }, scene), col);
    for (let s = 0; s < N; s++) {
      const a = s / N * Math.PI * 2;
      parts.push(tube2([0.05, 0.3, 0.55, 0.8, 1].map((t) => point(a, t, 0, -0.05)), 0.09, "#4a3a32"));
      parts.push(paintMesh(BABYLON.MeshBuilder.CreateSphere("p", { diameter: 0.42, segments: 4 }, scene), "#f4efe4"));
      parts[parts.length - 1].position.set(...point(a, 1, 0, -0.05));
    }
    const [hx, hy, hz] = hand;
    parts.push(tube2([[hx, hy, hz], [cx, top - 0.2, cz], [cx, top + 0.9, cz]], 0.2, "#6b4a34"));
    parts.push(tube2([[hx, hy, hz], [hx + 0.06, hy - 1.2, hz + 0.08], [hx + 0.35, hy - 1.9, hz + 0.1], [hx + 0.9, hy - 1.9, hz + 0.1], [hx + 1.15, hy - 1.35, hz + 0.1]], 0.3, "#8a5a36"));
    return parts;
  }

  // src/sculpt.ts
  function ell(c, r, rz = 0) {
    const cs = Math.cos(rz), sn = Math.sin(rz), R = Math.max(r[0], r[1], r[2]);
    const ex = rz ? R : r[0], ey = rz ? R : r[1];
    return {
      min: [c[0] - ex, c[1] - ey, c[2] - r[2]],
      max: [c[0] + ex, c[1] + ey, c[2] + r[2]],
      d: (x, y, z) => {
        const dx = x - c[0], dy = y - c[1], px = dx * cs + dy * sn, py = -dx * sn + dy * cs, pz = z - c[2];
        const k0 = Math.hypot(px / r[0], py / r[1], pz / r[2]), k1 = Math.hypot(px / (r[0] * r[0]), py / (r[1] * r[1]), pz / (r[2] * r[2]));
        return k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : k0 * (k0 - 1) / k1;
      }
    };
  }
  function cap(a, b, ra, rb = ra) {
    const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], L = bx * bx + by * by + bz * bz || 1, R = Math.max(ra, rb);
    return {
      min: [Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.min(a[2], b[2]) - R],
      max: [Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R, Math.max(a[2], b[2]) + R],
      d: (x, y, z) => {
        const px = x - a[0], py = y - a[1], pz = z - a[2], h = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / L));
        return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - (ra + (rb - ra) * h);
      }
    };
  }
  function rbox(c, s, r) {
    return {
      min: [c[0] - s[0] / 2, c[1] - s[1] / 2, c[2] - s[2] / 2],
      max: [c[0] + s[0] / 2, c[1] + s[1] / 2, c[2] + s[2] / 2],
      d: (x, y, z) => {
        const qx = Math.abs(x - c[0]) - s[0] / 2 + r, qy = Math.abs(y - c[1]) - s[1] / 2 + r, qz = Math.abs(z - c[2]) - s[2] / 2 + r;
        return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
      }
    };
  }
  var solid = (s, k = 0) => ({ ...s, k });
  var band = (y0, y1) => ({ min: [0, y0, 0], max: [0, y1, 0], d: (_x, y) => Math.max(y0 - y, y - y1) });
  var paint = (shape, color, soft = 0.5) => ({ shape, color, soft });
  function field(solids) {
    return (x, y, z) => {
      let d = 1e9;
      for (const s of solids) {
        const e = s.d(x, y, z);
        if (s.k > 0) {
          const h = Math.max(s.k - Math.abs(d - e), 0) / s.k;
          d = Math.min(d, e) - h * h * s.k * 0.25;
        } else d = Math.min(d, e);
      }
      return d;
    };
  }
  var cache = /* @__PURE__ */ new Map();
  var rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  function sculpt(key, cell, make) {
    const hit = cache.get(key);
    if (hit) return hit;
    const { solids, base, paints = [], floor } = make(), f0 = field(solids);
    const f = floor === void 0 ? f0 : (x, y, z) => Math.max(f0(x, y, z), floor - y);
    const lo = [0, 1, 2].map((i) => Math.min(...solids.map((s) => s.min[i])) - cell * 2), hi = [0, 1, 2].map((i) => Math.max(...solids.map((s) => s.max[i])) + cell * 2);
    const [nx, ny, nz] = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / cell) + 1);
    const val = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[id(i, j, k)] = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
    const g = { positions: [], normals: [], colors: [], uvs: [], indices: [] }, vert = new Int32Array(nx * ny * nz).fill(-1);
    const cols = paints.map((p) => rgb(p.color)), bc = rgb(base);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (let e = 0; e < 3; e++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
        const p = [i, j, k];
        p[(e + 1) % 3] += a;
        p[(e + 2) % 3] += b;
        const q = p.slice();
        q[e]++;
        const v0 = val[id(p[0], p[1], p[2])], v1 = val[id(q[0], q[1], q[2])];
        if (v0 < 0 === v1 < 0) continue;
        const t = v0 / (v0 - v1);
        sx += p[0] + (q[0] - p[0]) * t;
        sy += p[1] + (q[1] - p[1]) * t;
        sz += p[2] + (q[2] - p[2]) * t;
        n++;
      }
      if (!n) continue;
      const x = lo[0] + sx / n * cell, y = lo[1] + sy / n * cell, z = lo[2] + sz / n * cell, h = 0.05;
      let gx = f(x + h, y, z) - f(x - h, y, z), gy = f(x, y + h, z) - f(x, y - h, z), gz = f(x, y, z + h) - f(x, y, z - h);
      const l = Math.hypot(gx, gy, gz) || 1;
      gx /= l;
      gy /= l;
      gz /= l;
      vert[id(i, j, k)] = g.positions.length / 3;
      g.positions.push(x, y, z);
      g.normals.push(gx, gy, gz);
      g.uvs.push(0, 0);
      let c = bc.slice();
      paints.forEach((p, m) => {
        const t = Math.max(0, Math.min(1, 0.5 - p.shape.d(x, y, z) / p.soft));
        if (t) c = c.map((v, q) => v + (cols[m][q] - v) * t);
      });
      const shade2 = 0.93 + 0.07 * Math.max(-1, Math.min(1, gy + 0.35));
      g.colors.push(c[0] * shade2, c[1] * shade2, c[2] * shade2, 1);
    }
    for (let e = 0; e < 3; e++) {
      const u = (e + 1) % 3, w = (e + 2) % 3;
      for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const p = [i, j, k];
        if (!p[u] || !p[w]) continue;
        const q = p.slice();
        q[e]++;
        const a = val[id(i, j, k)] < 0;
        if (a === val[id(q[0], q[1], q[2])] < 0) continue;
        const at = (du, dw) => {
          const c = p.slice();
          c[u] -= du;
          c[w] -= dw;
          return vert[id(c[0], c[1], c[2])];
        };
        const v = [at(1, 1), at(0, 1), at(0, 0), at(1, 0)];
        if (v.some((t) => t < 0)) continue;
        if (a) g.indices.push(v[0], v[1], v[2], v[0], v[2], v[3]);
        else g.indices.push(v[0], v[2], v[1], v[0], v[3], v[2]);
      }
    }
    const test = [];
    BABYLON.VertexData.ComputeNormals(g.positions, g.indices, test);
    let dot = 0;
    for (let i = 0; i < test.length; i++) dot += test[i] * g.normals[i];
    if (dot < 0) for (let i = 0; i < g.indices.length; i += 3) {
      const t = g.indices[i + 1];
      g.indices[i + 1] = g.indices[i + 2];
      g.indices[i + 2] = t;
    }
    cache.set(key, g);
    return g;
  }

  // src/people.ts
  var COLORS = ["#d9483b", "#2f7d6d", "#3f63b5", "#e0a32e", "#8a4fa0", "#d96a93", "#3b4252"];
  var pick = (a) => a[Math.floor(Math.random() * a.length)];
  function randomOutfit() {
    const o = { hat: pick(["none", "beanie", "cap", "beret", "straw"]), glasses: pick(["none", "none", "round", "sun"]), neck: pick(["none", "scarf", "bow"]), pack: Math.random() < 0.35, shirt: Math.random() < 0.5, color: pick(COLORS) };
    if (o.hat === "none" && o.glasses === "none" && o.neck === "none") o.neck = "scarf";
    return o;
  }
  var outfitKey = (kind, o) => [kind, o.hat, o.glasses, o.neck, o.pack, o.shirt, o.color].join();
  var SPECIES = [
    { fur: "#f29a35", light: "#fff0d8", dark: "#6b3418", limb: "#f29a35" },
    // harimau
    { fur: "#e8702a", light: "#fff3e2", dark: "#5a2a18", limb: "#6e3820" },
    // rubah
    { fur: "#eab06c", light: "#ffeccb", dark: "#8a5a30", limb: "#eab06c" },
    // beruang
    { fur: "#53668a", light: "#fdf8ee", dark: "#2c3852", limb: "#53668a" },
    // penguin
    { fur: "#eee2d3", light: "#fffaf2", dark: "#e9a39c", limb: "#eee2d3" }
    // kelinci
  ];
  var PeopleFactory = class {
    constructor(scene) {
      this.scene = scene;
      const m = this.mat = new BABYLON.StandardMaterial("people", scene);
      m.diffuseColor = new BABYLON.Color3(0.86, 0.86, 0.86);
      m.emissiveColor = new BABYLON.Color3(0.2, 0.19, 0.18);
      m.specularColor = new BABYLON.Color3(0.07, 0.065, 0.06);
      m.specularPower = 20;
      const rim = new BABYLON.FresnelParameters();
      rim.bias = 0.1;
      rim.power = 2.5;
      rim.leftColor = new BABYLON.Color3(1.9, 1.75, 1.6);
      rim.rightColor = new BABYLON.Color3(0.85, 0.85, 0.85);
      m.emissiveFresnelParameters = rim;
      const t = new BABYLON.DynamicTexture("shadow", 64, scene, true), g = t.getContext();
      const r = g.createRadialGradient(32, 32, 2, 32, 32, 31);
      r.addColorStop(0, "rgba(0,0,0,.42)");
      r.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 64, 64);
      t.update();
      t.hasAlpha = true;
      const s = this.shadowMat = new BABYLON.StandardMaterial("shm", scene);
      s.disableLighting = true;
      s.diffuseTexture = t;
      s.opacityTexture = t;
      s.emissiveColor = BABYLON.Color3.Black();
      s.diffuseColor = BABYLON.Color3.Black();
    }
    scene;
    mat;
    bubbles = /* @__PURE__ */ new Map();
    shadowMat;
    paint(m, color) {
      const c = BABYLON.Color3.FromHexString(color), n = m.getTotalVertices(), a = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b, 1], i * 4);
      m.setVerticesData(BABYLON.VertexBuffer.ColorKind, a);
    }
    place(m, color, p, r) {
      m.position.set(...p);
      if (r) m.rotation.set(...r);
      this.paint(m, color);
      return m;
    }
    ball(color, size, p, r, seg = 8) {
      return this.place(BABYLON.MeshBuilder.CreateSphere("p", { diameterX: size[0], diameterY: size[1], diameterZ: size[2], segments: seg }, this.scene), color, p, r);
    }
    cyl(color, top, bottom, h, p, r, tess = 12) {
      return this.place(BABYLON.MeshBuilder.CreateCylinder("p", { diameterTop: top, diameterBottom: bottom, height: h, tessellation: tess }, this.scene), color, p, r);
    }
    box(color, s, p, r) {
      return this.place(BABYLON.MeshBuilder.CreateBox("p", { width: s[0], height: s[1], depth: s[2] }, this.scene), color, p, r);
    }
    torus(color, d, th, p, r) {
      return this.place(BABYLON.MeshBuilder.CreateTorus("p", { diameter: d, thickness: th, tessellation: 20 }, this.scene), color, p, r);
    }
    merge(parts, parent) {
      const m = BABYLON.Mesh.MergeMeshes(parts, true, true);
      m.material = this.mat;
      m.parent = parent;
      m.isPickable = false;
      return m;
    }
    node(name, parent, p = [0, 0, 0]) {
      const n = new BABYLON.TransformNode(name, this.scene);
      n.parent = parent;
      n.position.set(...p);
      return n;
    }
    umbrella(parent, color, lift) {
      const n = this.node("umbrella", parent), top = 31 + lift;
      this.merge(umbrellaParts(this.scene, color, top, 2.4, 2.4, [4.3, 9, 5]), n);
      return n;
    }
    /** Jadikan karakter penumpang motor: helm mengikuti bentuk telinga, plus jas hujan (tersembunyi sampai hujan). */
    rider(p, helmet, coat) {
      const { body, head, armL, armR, legL, legR } = p.rig, kind = p.kind, peng = kind === 3, HY = 4.8, light = "#f4efe4", dark = "#232c38";
      const H2 = [
        this.geo(sculpt(`helm,${kind},${helmet}`, 0.55, () => {
          const solids = [solid(ell([0, HY + 1.5, -0.3], [7, 6, 6.3]))];
          if (kind === 0 || kind === 2) for (const s of [-1, 1]) solids.push(solid(ell([s * 4.5, HY + 4.1, -0.1], [2.3, 2.3, 1.7]), 0.6));
          return { solids, base: helmet, floor: HY + 2.35, paints: [paint(ell([0, HY + 7, 0], [1.1, 3.4, 8]), light, 0.16)] };
        })),
        this.geo(sculpt(`helmback,${kind},${helmet}`, 0.6, () => ({ solids: [solid(ell([0, HY + 1, -2.7], [6.5, 3.5, 4]))], base: helmet, floor: HY - 2 }))),
        this.geo(sculpt("visor", 0.34, () => ({ solids: [solid(ell([0, HY + 2.8, 5.1], [3.7, 0.36, 1.6]))], base: dark })))
      ];
      for (const s of [-1, 1]) {
        H2.push(this.tube(dark, [[s * 6.3, HY + 0.4, 0.9], [s * 5.3, HY - 2.6, 2], [s * 2.6, HY - 4.5, 3.3], [0, HY - 4.9, 3.9]], 0.24));
        if (kind === 1) H2.push(this.torus(dark, 2.7, 0.65, [s * 4.35, HY + 6.15, -0.2], [0, 0, -s * 0.42]));
        if (kind === 4) H2.push(this.torus(dark, 3, 0.65, [s * 2.45, HY + 6.95, -0.35], [0, 0, -s * 0.28]));
      }
      this.merge(H2, head);
      legL.position.x = -2.7;
      legR.position.x = 2.7;
      const wear = [];
      wear.push(this.merge([this.geo(sculpt(`coat,${coat}`, 0.7, () => ({
        solids: [solid(cap([0, 10.9, 0], [0, 6, 0], 3, 5.5)), solid(cap([0, 6, -2], [0, 5.4, -4.4], 3, 2.4), 1.4)],
        base: coat,
        floor: 4.4,
        paints: [paint(band(5.6, 6.6), light, 0.14), paint(rbox([0, 8.5, 4], [0.34, 4.6, 3], 0.1), dark, 0.1)]
      }))), this.torus(coat, 4.6, 1.2, [0, 11.3, 0.1])], body));
      for (const [arm, s] of [[armL, -1], [armR, 1]]) wear.push(this.merge([this.geo(sculpt(`sleeve,${peng},${s},${coat}`, 0.6, () => ({
        solids: peng ? [solid(ell([s * 0.55, -2.4, 0], [1.2, 3, 1.75], s * 0.12)), solid(cap([0, 0, 0], [s * 0.4, -1.5, 0], 1.35), 0.6)] : [solid(cap([0, 0.1, 0], [s * 0.25, -3.2, 0], 1.5, 1.38))],
        base: coat,
        paints: [paint(band(-3.1, -2.5), light, 0.14)]
      })))], arm));
      for (const leg of [legL, legR]) wear.push(this.merge([this.geo(sculpt(`trouser,${coat}`, 0.62, () => ({ solids: [solid(cap([0, 0, 0], [0, -3.1, 0], 1.7, 1.5))], base: coat, paints: [paint(band(-3.6, -2.9), dark, 0.12)] })))], leg));
      let on2 = true;
      const set = (wet) => {
        if (wet !== on2) {
          on2 = wet;
          wear.forEach((m) => m.setEnabled(wet));
        }
      };
      set(false);
      return set;
    }
    bubble(text) {
      let m = this.bubbles.get(text);
      if (!m) {
        const t = new BABYLON.DynamicTexture("b" + text, 128, this.scene, true), g = t.getContext();
        g.fillStyle = "#fffaf0";
        g.strokeStyle = "#4a2c1c";
        g.lineWidth = 6;
        g.beginPath();
        g.arc(64, 60, 50, 0, 7);
        g.fill();
        g.stroke();
        g.fillStyle = text === "!" ? "#d9342b" : "#4a2c1c";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = `900 ${text === "!" ? 76 : 56}px system-ui, sans-serif`;
        g.fillText(text, 64, 64);
        t.update();
        t.hasAlpha = true;
        m = new BABYLON.StandardMaterial("bm" + text, this.scene);
        m.disableLighting = true;
        m.emissiveTexture = t;
        m.opacityTexture = t;
        m.backFaceCulling = false;
        this.bubbles.set(text, m);
      }
      return m;
    }
    geo(g) {
      const m = new BABYLON.Mesh("s", this.scene), v = new BABYLON.VertexData();
      v.positions = g.positions.slice();
      v.normals = g.normals.slice();
      v.colors = g.colors.slice();
      v.uvs = g.uvs.slice();
      v.indices = g.indices.slice();
      v.applyToMesh(m);
      return m;
    }
    tube(color, path, radius) {
      const m = BABYLON.MeshBuilder.CreateTube("p", { path: path.map((p) => new BABYLON.Vector3(...p)), radius, tessellation: 5, cap: 3 }, this.scene);
      this.paint(m, color);
      return m;
    }
    /** Bentuk dasar kepala tiap hewan (dipakai untuk mesh dan untuk menempel wajah). */
    headShape(kind) {
      const S = SPECIES[kind], HY = 4.8, ink = "#2b1a12", blush = "#f7938a";
      const solids = [solid(ell([0, HY, 0], [5.9, 5.15, 5.3])), solid(ell([0, HY - 1.7, 0.4], [6.15, 3.2, 4.7]), 1.8)];
      const paints = [];
      const both = (fn) => [-1, 1].forEach(fn);
      if (kind === 3) {
        both((s) => paints.push(paint(ell([s * 2.1, HY - 0.3, 5], [2.75, 3.2, 3.2]), S.light)));
        paints.push(paint(ell([0, HY - 2.4, 4.6], [4.2, 2.3, 3]), S.light));
      } else {
        solids.push(solid(ell([0, HY - 2.3, 3.75], [3, 1.95, 2]), 1));
        paints.push(paint(ell([0, HY - 2.45, 4.6], [3.15, 2.05, 2.6]), S.light));
      }
      if (kind === 1) both((s) => {
        paints.push(paint(ell([s * 4.2, HY - 2.7, 2.6], [3.2, 2.1, 3.4], s * 0.35), S.light));
        solids.push(solid(cap([s * 4.3, HY - 1.8, 1], [s * 7, HY - 2.6, 0.4], 1.3, 0.2), 1.1));
        paints.push(paint(cap([s * 4.6, HY - 2.3, 1.1], [s * 7.1, HY - 2.8, 0.4], 1.1, 0.4), S.light));
      });
      both((s) => {
        if (kind === 0 || kind === 2) {
          solids.push(solid(ell([s * 4.4, HY + 3.95, -0.1], [1.95, 1.95, 1.15]), 0.7));
          paints.push(paint(ell([s * 4.5, HY + 4.05, 1], [1.15, 1.15, 0.9]), kind === 0 ? S.light : S.dark));
        }
        if (kind === 1) {
          solids.push(solid(cap([s * 3.3, HY + 3.4, -0.2], [s * 5.1, HY + 8, -0.2], 2, 0.3), 0.7));
          paints.push(paint(cap([s * 3.6, HY + 4.3, 1.4], [s * 4.75, HY + 7, 0.6], 1.05, 0.15), S.light, 0.2));
          paints.push(paint(ell([s * 5.2, HY + 8.2, -0.2], [1.5, 1.7, 2]), S.dark));
        }
        if (kind === 4) {
          solids.push(solid(ell([s * 2.85, HY + 8.1, -0.35], [1.5, 4.5, 1.05], s * -0.28), 0.8));
          paints.push(paint(ell([s * 2.92, HY + 8.3, 0.65], [0.8, 3.4, 0.9], s * -0.28), "#f3a7a2", 0.3));
        }
        paints.push(paint(ell([s * 3.8, HY - 1.55, 3.9], [1.05, 0.68, 1.6]), blush, 0.7));
      });
      if (kind === 0) {
        paints.push(paint(cap([0, HY + 4.6, 2.9], [0, HY + 2.9, 4.8], 0.42, 0.14), S.dark, 0.2));
        both((s) => {
          paints.push(paint(cap([s * 1.9, HY + 4.5, 2.6], [s * 1.3, HY + 3.2, 4.6], 0.4, 0.12), S.dark, 0.2));
          for (const y of [0.4, -0.9]) paints.push(paint(cap([s * 6.2, HY + y + 0.2, 0.6], [s * 4.2, HY + y - 0.1, 3.4], 0.42, 0.1), S.dark, 0.2));
        });
      }
      return { solids, base: S.fur, paints };
    }
    surf = /* @__PURE__ */ new Map();
    /** kedalaman permukaan depan kepala pada titik (x, y) */
    headZ(kind) {
      let fn = this.surf.get(kind);
      if (!fn) {
        const f = field(this.headShape(kind).solids);
        const memo = /* @__PURE__ */ new Map();
        fn = (x, y) => {
          const key = x.toFixed(2) + "," + y.toFixed(2);
          let z = memo.get(key);
          if (z === void 0) {
            z = 9;
            while (z > 0 && f(x, y, z) > 0) z -= 0.04;
            memo.set(key, z);
          }
          return z;
        };
        this.surf.set(kind, fn);
      }
      return fn;
    }
    create(kind, o) {
      const S = SPECIES[kind], peng = kind === 3, ink = "#2b1a12", c = o.color;
      const root = this.node("person", null);
      root.scaling.setAll(0.88);
      const body = this.node("body", root);
      const torso = [this.geo(sculpt(`torso,${kind},${o.shirt},${o.shirt || o.neck !== "none" ? c : ""},${!!o.apron}`, 0.5, () => {
        const paints = [];
        if (o.shirt) {
          paints.push(paint(band(10.9, 14), S.fur), paint(ell([0, 11.5, 0.6], [2.5, 0.9, 3]), "#f4efe4"), paint(band(0, 6.1), "#3b4a66", 0.15), paint(band(6.1, 6.55), "#f4efe4", 0.12));
        } else {
          paints.push(paint(ell([0, 7.5, 2.9], [2.6, 3.2, 2]), S.light, 0.4));
          if (kind === 0) for (const s of [-1, 1]) for (const y of [6.8, 9]) paints.push(paint(cap([s * 4, y + 0.3, -0.4], [s * 2.2, y - 0.2, 1.6], 0.42, 0.1), S.dark, 0.2));
        }
        if (o.apron) paints.push(
          paint(rbox([0, 7.1, 3], [4.6, 5.4, 3.4], 0.8), "#2f5d50", 0.15),
          paint(rbox([0, 6.3, 3], [2.2, 1.5, 3.6], 0.4), "#e9dfc8", 0.12),
          ...[-1, 1].map((s) => paint(cap([s * 1.9, 9.4, 2.6], [s * 1.2, 11.6, 1.6], 0.35), "#2f5d50", 0.12))
        );
        return { solids: [solid(ell([0, 7.4, 0], [3.65, 3.7, 3.15])), solid(ell([0, 9.6, 0], [2.75, 2.5, 2.35]), 1.6), solid(cap([0, 10, 0], [0, 12, 0.1], 1.9), 0.9)], base: o.shirt ? c : S.fur, paints };
      }))];
      if (o.neck === "scarf") torso.push(
        this.torus(c, 4.5, 1.45, [0, 11.45, 0.15]),
        this.geo(sculpt(`scarf,${c}`, 0.3, () => ({ solids: [solid(cap([1.1, 11.2, 2.5], [1.7, 8.6, 3.35], 0.55, 0.75)), solid(ell([1.15, 11.2, 2.5], [0.85, 0.75, 0.7]), 0.3)], base: c, paints: [paint(band(8.9, 9.25), "#f4efe4", 0.1)] })))
      );
      if (o.neck === "bow") torso.push(this.geo(sculpt(`bow,${c}`, 0.24, () => ({ solids: [solid(ell([-0.95, 11.05, 3.05], [1.05, 0.72, 0.42], -0.18)), solid(ell([0.95, 11.05, 3.05], [1.05, 0.72, 0.42], 0.18)), solid(ell([0, 11.05, 3.2], [0.45, 0.5, 0.45]), 0.15)], base: c }))));
      if (o.pack) torso.push(
        this.geo(sculpt("pack", 0.45, () => ({ solids: [solid(rbox([0, 8.6, -3.55], [4.6, 4.9, 2.5], 1.1)), solid(rbox([0, 7.8, -4.75], [2.8, 2.2, 0.9], 0.4), 0.15)], base: "#a86c3a", paints: [paint(band(9.7, 12), "#8a5429", 0.12), paint(rbox([0, 9.6, -4.9], [0.7, 0.8, 1], 0.2), "#e8c56f", 0.1)] }))),
        ...[-1, 1].map((s) => this.tube("#8a5429", [[s * 1.7, 10.8, -2.6], [s * 2.15, 11.55, -0.6], [s * 2.3, 10.7, 1.6], [s * 2.55, 8.6, 2], [s * 2.6, 7.3, 1.4]], 0.32))
      );
      this.merge(torso, body);
      const head = this.node("head", body, [0, 11.2, 0]);
      const HY = 4.8, B = 5.15, Z = this.headZ(kind);
      const H2 = [this.geo(sculpt(`head,${kind}`, 0.44, () => this.headShape(kind)))];
      if (peng) H2.push(this.geo(sculpt("beak", 0.2, () => ({ solids: [solid(cap([0, HY - 1.6, 5], [0, HY - 1.85, 6.5], 0.95, 0.26)), solid(ell([0, HY - 1.6, 5.15], [1.25, 0.75, 0.6]), 0.4)], base: "#f7a928" }))));
      else H2.push(this.geo(sculpt(`nose,${kind}`, 0.18, () => ({ solids: [solid(ell([0, HY - 1.42, Z(0, HY - 1.42) + 0.02], [0.78, 0.5, 0.46]))], base: kind === 0 || kind === 4 ? "#e2756d" : ink, paints: [paint(ell([-0.26, HY - 1.22, Z(0, HY - 1.42) + 0.48], [0.22, 0.14, 0.3]), kind === 0 || kind === 4 ? "#ffc4bd" : "#8a6a5c", 0.14)] }))));
      if (o.hat !== "none" && kind === 4) {
        H2.push(this.geo(sculpt(`flower,${c}`, 0.22, () => ({ solids: [0, 1, 2, 3, 4].map((i) => solid(ell([1.2 + Math.cos(i * 1.256) * 0.82, HY + 4.5 + Math.sin(i * 1.256) * 0.82, 2.9], [0.68, 0.68, 0.34]), 0.15)).concat(solid(ell([1.2, HY + 4.5, 3.15], [0.55, 0.55, 0.45]))), base: c, paints: [paint(ell([1.2, HY + 4.5, 3.3], [0.62, 0.62, 0.55]), "#ffe08a", 0.1)] }))));
      } else if (o.hat !== "none") {
        const r = peng ? 3.5 : kind === 1 ? 2.15 : 2.5, y = HY + B - (peng ? 0.55 : 0.4), R = (k) => k * r;
        const light = "#f4efe4";
        H2.push(this.geo(sculpt(`hat,${o.hat},${c},${r},${y}`, 0.28, () => {
          if (o.hat === "beanie") return {
            solids: [solid(ell([0, y, 0], [R(1), R(1.12), R(1)])), solid(ell([0, y + R(1.12) + 0.3, 0], [0.75, 0.75, 0.75]), 0.2)],
            base: c,
            floor: y - 0.15,
            paints: [paint(band(y - 2, y + 0.7), light, 0.16), paint(band(y + R(1.12) - 0.12, y + 20), light, 0.16)]
          };
          if (o.hat === "cap") return {
            solids: [solid(ell([0, y, 0], [R(1.02), R(0.9), R(1.02)])), solid(ell([0, y + 0.3, R(0.98)], [R(0.8), 0.32, R(0.78)]), 0.25), solid(ell([0, y + R(0.9), 0], [0.34, 0.24, 0.34]), 0.1)],
            base: c,
            floor: y - 0.05,
            paints: [paint(ell([0, y + R(0.9) + 0.1, 0], [0.45, 0.4, 0.45]), light, 0.14), paint(ell([0, y + R(0.45), R(1)], [0.7, 0.7, 0.8]), light, 0.14)]
          };
          if (o.hat === "beret") return { solids: [solid(ell([0.35, y + 0.75, 0], [R(1.25), 0.95, R(1.2)], -0.16)), solid(ell([0, y + 0.25, 0], [R(0.82), 0.55, R(0.82)]), 0.5), solid(cap([0.55, y + 1.5, 0], [0.8, y + 2.15, 0], 0.24), 0.2)], base: c, floor: y - 0.1 };
          if (o.hat === "straw") return {
            solids: [solid(ell([0, y + 0.3, 0], [R(1.6), 0.3, R(1.6)])), solid(ell([0, y + 0.4, 0], [R(0.95), R(0.9), R(0.95)]), 0.35)],
            base: "#ecc871",
            paints: [paint(band(y + 0.55, y + 1.15), c, 0.14)]
          };
          return { solids: [solid(cap([0, y + 0.6, 0], [0, y + 1.9, 0], R(0.8), R(0.9)))], base: light, floor: y - 0.05, paints: [paint(band(y - 1, y + 0.85), "#2f5d50", 0.14)] };
        })));
      }
      const eyeY = HY + 0.15, eyeX = 2.15, eyeZ = Z(eyeX, eyeY);
      if (o.glasses !== "none") {
        const z = eyeZ + 1.15, frame = o.glasses === "sun" ? "#1d1d22" : "#6a3f24";
        for (const s of [-1, 1]) {
          H2.push(this.torus(frame, 3.05, 0.27, [s * eyeX, eyeY, z], [1.5708, 0, 0]));
          if (o.glasses === "sun") H2.push(this.ball("#20222c", [3, 3, 0.35], [s * eyeX, eyeY, z]));
          H2.push(this.tube(frame, [[s * 3.6, eyeY + 0.2, z], ...[4.2, 4.9, 5.4].map((x) => [s * x, eyeY + 0.3, Math.max(1.6, Z(x, eyeY + 0.3)) + 0.18])], 0.14));
        }
        H2.push(this.tube(frame, [[-0.68, eyeY + 0.3, z], [0, eyeY + 0.55, z + 0.05], [0.68, eyeY + 0.3, z]], 0.14));
      }
      this.merge(H2, head);
      const eyes = this.node("eyes", head, [0, eyeY, 0]);
      const E = [];
      for (const s of [-1, 1]) {
        E.push(
          this.ball("#2a170d", [1.8, 2.25, 0.85], [s * eyeX, 0, eyeZ - 0.08], [0, s * 0.3, 0], 10),
          this.ball("#8a5128", [1.15, 0.85, 0.35], [s * eyeX - s * 0.02, -0.55, eyeZ + 0.28], [0, s * 0.3, 0], 6),
          this.ball("#ffffff", [0.7, 0.72, 0.3], [s * eyeX + 0.33, 0.45, eyeZ + 0.36], void 0, 8),
          this.ball("#ffffff", [0.3, 0.3, 0.2], [s * eyeX - 0.34, -0.35, eyeZ + 0.4], void 0, 6)
        );
      }
      this.merge(E, eyes);
      const my = HY - (peng ? 3.05 : 2.85), mz = Z(0, my);
      const mouth = this.node("mouth", head, [0, my, mz - 0.1]);
      this.merge([this.ball("#7a2b2b", [1.55, 1.5, 0.7], [0, 0, 0]), this.ball("#f28c8c", [0.95, 0.55, 0.4], [0, -0.33, 0.26])], mouth);
      const smile = this.node("smile", head, [0, my, 0]);
      this.merge([this.tube(ink, [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => {
        const x = i * 0.2, y = i * i * 0.028 - 0.22;
        return [x, y, Z(x, my + y) + 0.05];
      }), 0.13)], smile);
      const brows = this.node("brows", head, [0, 0, 0]);
      this.merge([-1, 1].map((s) => this.tube(kind === 4 ? "#a8766c" : S.dark, [-0.65, -0.4, -0.15, 0.1, 0.35, 0.65].map((d) => {
        const x = s * 2.15 + d, y = HY + 2.3 - d * d * 0.6;
        return [x, y, Z(x, y) + 0.08];
      }), 0.15)), brows);
      const arm = (s) => {
        const p = this.node("arm", body, [s * 3.2, 10.6, 0]);
        this.merge([this.geo(sculpt(`arm,${kind},${s},${o.shirt ? c : ""}`, 0.42, () => {
          const paints = [];
          if (peng) {
            if (o.shirt) paints.push(paint(band(-2.6, 3), c, 0.12), paint(band(-2.95, -2.6), "#f4efe4", 0.1));
            return { solids: [solid(ell([s * 0.55, -2.5, 0], [0.85, 2.85, 1.35], s * 0.12)), solid(cap([0, 0, 0], [s * 0.4, -1.5, 0], 1), 0.6)], base: S.fur, paints };
          }
          if (o.shirt) paints.push(paint(band(-2.75, 3), c, 0.12), paint(band(-3.1, -2.75), "#f4efe4", 0.1));
          else if (kind === 0) paints.push(paint(band(-2.3, -1.85), S.dark, 0.15), paint(band(-3.2, -2.85), S.dark, 0.15));
          if (kind === 1) paints.push(paint(band(-9, -3.25), S.limb, 0.2));
          paints.push(paint(ell([s * 0.25, -4.45, 1.15], [0.66, 0.6, 0.6]), S.light, 0.2));
          return { solids: [solid(cap([0, 0, 0], [s * 0.25, -3.5, 0], 1.12, 0.98)), solid(ell([s * 0.28, -4.2, 0.1], [1.22, 1.15, 1.22]), 0.5), solid(ell([s * -0.55, -3.95, 0.65], [0.46, 0.55, 0.46]), 0.3)], base: S.fur, paints };
        }))], p);
        return p;
      };
      const leg = (s) => {
        const shoe = peng ? "#f5a329" : shoeColor;
        const p = this.node("leg", body, [s * 1.65, 5, 0]);
        this.merge([this.geo(sculpt(`leg,${kind},${s},${shoe},${o.shirt}`, 0.42, () => {
          if (peng) return { solids: [solid(cap([0, 0, 0], [0, -3.7, 0], 1.2, 0.85)), solid(ell([s * 0.2, -4.45, 0.95], [1.55, 0.62, 2.05]), 0.45)], base: S.dark, paints: [paint(band(-9, -3.55), shoe, 0.2)], floor: -4.95 };
          const paints = [paint(band(-9, -3.45), shoe, 0.12), paint(band(-9, -4.55), "#f4efe4", 0.1), paint(ell([0, -3.75, 2.25], [0.7, 0.45, 0.8]), "#f4efe4", 0.15)];
          if (o.shirt) paints.unshift(paint(band(-1.5, 3), "#3b4a66", 0.12));
          return { solids: [solid(cap([0, 0, 0], [0, -3.4, 0], 1.38, 1.08)), solid(ell([0, -4.15, 0.62], [1.48, 1.02, 1.95]), 0.4)], base: S.limb, paints, floor: -4.95 };
        }))], p);
        return p;
      };
      const shoeColor = pick(["#d9483b", "#2f7d6d", "#3f63b5", "#5a3b28", "#e0a32e"]);
      const armL = arm(-1), armR = arm(1), legL = leg(-1), legR = leg(1);
      const tail = this.node("tail", body, [0, 6.2, o.pack ? -2.4 : -2.6]);
      this.merge([this.geo(sculpt(`tail,${kind}`, 0.48, () => {
        if (kind === 0) {
          const at = (i) => [0, i * i * 0.13, -i * 0.85];
          const solids = [0, 1, 2, 3, 4].map((i) => solid(cap(at(i), at(i + 1), 0.78), 0.2));
          return { solids, base: S.fur, paints: [1.5, 3.2].map((i) => paint(ell(at(i), [1.2, 1.2, 0.45]), S.dark, 0.2)).concat(paint(ell(at(5), [1.1, 1.1, 1.1]), S.dark, 0.2)) };
        }
        if (kind === 1) return { solids: [solid(cap([0, 0, 0], [0, 1.2, -2.8], 0.8, 1.9)), solid(cap([0, 1.2, -2.8], [0, 3.4, -5.6], 1.9, 0.35), 0.5)], base: S.fur, paints: [paint(ell([0, 3.4, -5.6], [2.4, 2.4, 2.4]), S.light, 0.3)] };
        const r = kind === 4 ? 1.55 : 1.05;
        return { solids: [solid(ell([0, 0, -0.65], [r, r, r]))], base: kind === 4 ? S.light : S.fur };
      }))], tail);
      const cup = this.node("cup", armR, [0.2, -4.6, 0]);
      this.merge([this.cyl("#fffaf0", 2, 1.6, 2.3, [0, 0, 1.1], void 0, 24), this.cyl("#6b3f22", 1.7, 1.7, 0.1, [0, 1.17, 1.1], void 0, 24), this.torus("#fffaf0", 1.2, 0.3, [1.1, 0, 1.1], [1.5708, 0, 0])], cup);
      cup.setEnabled(false);
      const book = this.node("book", body, [0, 10.2, 6.2]);
      this.merge([this.box("#fdf6e6", [3, 3.8, 0.3], [-1.5, 0, 0], [0, 0.25, 0]), this.box("#fdf6e6", [3, 3.8, 0.3], [1.5, 0, 0], [0, -0.25, 0]), this.box(o.color, [3.2, 4, 0.2], [-1.5, 0, 0.3], [0, 0.25, 0]), this.box(o.color, [3.2, 4, 0.2], [1.5, 0, 0.3], [0, -0.25, 0])], book);
      book.rotation.x = 0.35;
      book.setEnabled(false);
      const shadow = BABYLON.MeshBuilder.CreatePlane("sh", { size: 10 }, this.scene);
      shadow.material = this.shadowMat;
      shadow.parent = root;
      shadow.rotation.x = 1.5708;
      shadow.position.y = 0.12;
      shadow.isPickable = false;
      const bub = BABYLON.MeshBuilder.CreatePlane("bub", { size: 5.5 }, this.scene);
      bub.parent = root;
      bub.position.set(0, kind === 4 ? 31 : 27, 0);
      bub.billboardMode = 7;
      bub.isPickable = false;
      bub.setEnabled(false);
      return new Person(kind, o, root, body, head, eyes, mouth, armL, armR, legL, legR, tail, cup, book, bub, shadow, (t) => this.bubble(t), smile, brows);
    }
  };
  var Person = class {
    constructor(kind, outfit, root, body, head, eyes, mouth, armL, armR, legL, legR, tail, cup, book, bub, shadow, mat2, smile, brows) {
      this.kind = kind;
      this.outfit = outfit;
      this.root = root;
      this.body = body;
      this.head = head;
      this.eyes = eyes;
      this.mouth = mouth;
      this.armL = armL;
      this.armR = armR;
      this.legL = legL;
      this.legR = legR;
      this.tail = tail;
      this.cup = cup;
      this.book = book;
      this.bub = bub;
      this.shadow = shadow;
      this.mat = mat2;
      this.smile = smile;
      this.brows = brows;
    }
    kind;
    outfit;
    root;
    body;
    head;
    eyes;
    mouth;
    armL;
    armR;
    legL;
    legR;
    tail;
    cup;
    book;
    bub;
    shadow;
    mat;
    smile;
    brows;
    pose = "stand";
    heading = 0;
    holding = false;
    say = "";
    sitting = false;
    t = Math.random() * 20;
    cur = [];
    /** jeda kecil agar reaksi tidak serempak */
    lag = Math.random() * 0.45;
    alarm = 0;
    shown = "";
    gesture = "";
    gLeft = 0;
    gWait = 2 + Math.random() * 9;
    px = NaN;
    pz = 0;
    stride = Math.random() * 6;
    pace = 8;
    get rig() {
      return { body: this.body, head: this.head, armL: this.armL, armR: this.armR, legL: this.legL, legR: this.legR };
    }
    /** Gerak kecil sesekali supaya karakter terasa hidup. */
    idle(dt, calm) {
      const free = ["sit", "stand", "watch", "chat"].includes(this.pose) && !this.holding;
      const busy = ["drink", "read"].includes(this.pose);
      if (!calm || !free && !busy) {
        this.gesture = "";
        return;
      }
      if (this.gesture) {
        if ((this.gLeft -= dt) <= 0) {
          this.gesture = "";
          this.gWait = 5 + Math.random() * 9;
        }
        return;
      }
      if ((this.gWait -= dt) > 0) return;
      this.gesture = pick(free ? ["wave", "laugh", "stretch", "look", "nod"] : ["look", "nod"]);
      this.gLeft = this.gesture === "look" ? 2.4 : 1.7;
    }
    dispose() {
      this.root.dispose(false, false);
    }
    umbrella = null;
    wet = false;
    /** Payung saat kehujanan di trotoar. `lift` membedakan tinggi dua jalur agar payung tidak bertabrakan. */
    setUmbrella(on2, F, lift) {
      this.wet = on2;
      if (on2 && !this.umbrella) this.umbrella = F.umbrella(this.root, this.outfit.color, lift);
      this.umbrella?.setEnabled(on2);
    }
    /** level: 0 santai, 1 tegang, 2 panik, 3 lemas setelah roboh. lookAt: arah hadap ke meja permainan. */
    update(dt, level, lookAt) {
      this.t += dt;
      const t = this.t;
      this.alarm = level ? this.alarm + dt : 0;
      const L = this.alarm > this.lag ? level : 0;
      const sit = this.sitting, lift = sit ? 2.2 : 0;
      const pos = this.root.position;
      if (dt > 0 && !Number.isNaN(this.px)) {
        const v = Math.hypot(pos.x - this.px, pos.z - this.pz) / dt;
        if (v > 0.5 && v < 40) this.pace += (v - this.pace) * Math.min(1, dt * 8);
      }
      this.px = pos.x;
      this.pz = pos.z;
      this.stride += dt * (2.6 + this.pace * 0.6);
      this.idle(dt, level === 0);
      const breath = Math.sin(t * 2.1);
      let p = [lift + breath * 0.09, 0, breath * 0.015, Math.sin(t * 0.6) * 0.18, 0, 0, -0.18 - breath * 0.04, 0, 0.18 + breath * 0.04, 0, 0, 0.3, 1, 0, 0];
      if (sit) {
        p[9] = p[10] = -1.45;
        p[5] = p[7] = -1;
        p[6] = -0.05;
        p[8] = 0.05;
      }
      const pose = this.pose;
      if (pose === "walk") {
        const s = Math.sin(this.stride), roll = this.kind === 3 ? 0.13 : 0.045;
        p[0] = Math.abs(Math.cos(this.stride)) * 0.5;
        p[1] = 0.08;
        p[9] = s * 0.62;
        p[10] = -s * 0.62;
        p[5] = -s * 0.6;
        p[7] = s * 0.6;
        p[3] = 0;
        p[13] = s * roll;
        p[4] = -s * roll * 0.6;
        p[2] = Math.cos(this.stride * 2) * 0.03;
      } else if (pose === "order") {
        p[7] = -1.35 + Math.sin(t * 6) * 0.25;
        p[8] = 0.25;
        p[2] = -0.08 + Math.sin(t * 3) * 0.07;
        p[11] = 0.3 + Math.abs(Math.sin(t * 11)) * 0.6;
        p[3] = 0;
      } else if (pose === "drink") {
        const k2 = Math.max(0, Math.sin(t * 0.9) - 0.35) / 0.65;
        p[7] = -1.15 - k2 * 0.95;
        p[8] = -k2 * 0.22;
        p[2] = -k2 * 0.2;
        p[3] *= 1 - k2;
        p[12] = k2 > 0.8 ? 0.15 : 1;
      } else if (pose === "read") {
        p[5] = p[7] = -1.25;
        p[6] = 0.12;
        p[8] = -0.12;
        p[2] = 0.14;
        p[3] = Math.sin(t * 0.8) * 0.12;
      } else if (pose === "chat") {
        const on2 = Math.sin(t * 0.7) > 0;
        if (on2) {
          p[7] = -1.4 + Math.sin(t * 5) * 0.4;
          p[8] = 0.5;
          p[11] = 0.3 + Math.abs(Math.sin(t * 10)) * 0.55;
        }
        p[2] = Math.sin(t * 2.2) * 0.07;
        p[4] = Math.sin(t * 1.3) * 0.08;
      } else if (pose === "brew") {
        p[5] = -1.3 + Math.sin(t * 7) * 0.22;
        p[7] = -1.3 + Math.sin(t * 7 + 2) * 0.22;
        p[6] = 0.1;
        p[8] = -0.1;
        p[2] = 0.2;
        p[3] = 0;
        p[1] = 0.06;
      } else if (pose === "wipe" && !this.holding) {
        p[7] = -1.05;
        p[8] = Math.sin(t * 4) * 0.45;
        p[2] = 0.1;
      } else if (pose === "reach") {
        p[1] = 0.1;
        p[7] = -1.5 + Math.sin(t * 5) * 0.08;
        p[8] = -0.12;
        p[2] = 0.18;
        p[3] = 0;
      } else if (pose === "watch") {
        p[2] = 0.14;
        p[3] = Math.sin(t * 0.9) * 0.1;
      } else if (pose === "cheer") {
        p[6] = -2.3;
        p[8] = 2.3;
        p[5] = p[7] = -0.2;
        p[11] = 1.3;
        p[2] = -0.1;
        p[0] += Math.abs(Math.sin(t * 8)) * 0.6;
      } else if (pose === "ride") {
        p[1] = 0.1;
        p[5] = p[7] = -1.3;
        p[6] = -0.05;
        p[8] = 0.05;
        p[9] = p[10] = -0.7;
        p[3] *= 0.3;
      } else if (pose === "pillion") {
        p[1] = -0.1;
        p[5] = p[7] = -0.75;
        p[6] = 0.05;
        p[8] = -0.05;
        p[9] = p[10] = -0.7;
        p[3] = Math.sin(t * 0.5) * 0.45;
      } else if (this.holding) {
        p[7] = -1.15;
      }
      const g = this.gesture;
      if (g === "wave") {
        p[5] = -0.25;
        p[6] = -2.35 - Math.sin(t * 10) * 0.35;
        p[4] = 0.1;
        p[11] = 0.75;
        p[14] = 0.25;
      } else if (g === "laugh") {
        p[0] += Math.abs(Math.sin(t * 11)) * 0.3;
        p[2] = -0.14;
        p[11] = 1;
        p[12] = 0.16;
        p[14] = 0.3;
      } else if (g === "stretch") {
        p[5] = p[7] = -0.25;
        p[6] = -2.6;
        p[8] = 2.6;
        p[1] = -0.08;
        p[2] = -0.16;
        p[12] = 0.14;
      } else if (g === "look") {
        p[3] = Math.sin(this.gLeft * 2.6) * 0.65;
        p[14] = 0.15;
      } else if (g === "nod") {
        p[2] += Math.sin(t * 8) * 0.13;
      }
      if (this.holding && pose === "walk" || this.wet) p[7] = -1.15;
      if (L === 1) {
        const q = Math.sin(t * 38) * 0.05;
        p = [lift, 0.14, -0.06, 0, q, -2.15, 0.32, -2.15, -0.32, sit ? -1.45 : 0, sit ? -1.45 : 0, 0.55, 1.18, 0, 0.55];
        p[5] += q;
        p[7] -= q;
      } else if (L === 2) {
        const j = Math.abs(Math.sin(t * 10));
        p = [lift + j * (sit ? 1.3 : 2.6), -0.05, -0.12, Math.sin(t * 17) * 0.3, 0, -0.2, -2.3 - Math.sin(t * 21) * 0.3, -0.2, 2.3 + Math.sin(t * 21 + 1.7) * 0.3, sit ? -1.45 : Math.sin(t * 14) * 0.35, sit ? -1.45 : -Math.sin(t * 14) * 0.35, 1.6, 1.3, 0, 0.8];
      } else if (L === 3) {
        p = [lift, 0.1, 0.22, Math.sin(t * 3.2) * 0.28, 0, -2.5, -0.55, -2.5, 0.55, sit ? -1.45 : 0, sit ? -1.45 : 0, 0.75, 0.45, 0, 0.45];
      }
      const k = 1 - Math.exp(-dt * 14);
      if (!this.cur.length) this.cur = p.slice();
      const c = this.cur;
      for (let i = 0; i < p.length; i++) c[i] += (p[i] - c[i]) * k;
      this.body.position.y = c[0];
      this.body.rotation.x = c[1];
      this.body.rotation.z = c[13];
      this.brows.position.y = c[14];
      this.head.rotation.set(c[2], c[3], c[4]);
      this.armL.rotation.set(c[5], 0, c[6]);
      this.armR.rotation.set(c[7], 0, c[8]);
      this.legL.rotation.x = c[9];
      this.legR.rotation.x = c[10];
      const open = c[11] > 0.45;
      this.mouth.setEnabled(open);
      this.smile.setEnabled(!open);
      this.mouth.scaling.set(c[11] > 0.8 ? 1.15 : 1, c[11], 1);
      const blink = L === 0 && t % 3.7 < 0.11 ? 0.12 : 1;
      this.eyes.scaling.set(c[12] > 1 ? c[12] : 1, c[12] * blink, 1);
      this.tail.rotation.y = Math.sin(t * (L === 2 ? 16 : 2.4)) * 0.3;
      const want = L ? lookAt : this.heading;
      let d = want - this.root.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.root.rotation.y += d * (1 - Math.exp(-dt * 8));
      this.shadow.setEnabled(!sit);
      this.cup.setEnabled((this.holding || pose === "drink") && L === 0);
      this.cup.rotation.x = -this.armR.rotation.x;
      this.book.setEnabled(pose === "read" && L === 0);
      const say = L === 2 ? "!" : L === 1 ? "…" : L === 3 ? "×_×" : this.say;
      if (say !== this.shown) {
        this.shown = say;
        this.bub.setEnabled(!!say);
        if (say) this.bub.material = this.mat(say);
      }
    }
  };

  // src/shadows.ts
  var mat = null;
  function softShadow(scene, w, d, strength = 1) {
    if (!mat) {
      const t = new BABYLON.DynamicTexture("soft", 128, scene, true), g = t.getContext();
      const r = g.createRadialGradient(64, 64, 8, 64, 64, 63);
      r.addColorStop(0, "rgba(0,0,0,.5)");
      r.addColorStop(0.55, "rgba(0,0,0,.3)");
      r.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
      t.update();
      t.hasAlpha = true;
      mat = new BABYLON.StandardMaterial("softm", scene);
      mat.disableLighting = true;
      mat.diffuseTexture = t;
      mat.opacityTexture = t;
      mat.diffuseColor = BABYLON.Color3.Black();
      mat.emissiveColor = BABYLON.Color3.Black();
    }
    const p = BABYLON.MeshBuilder.CreatePlane("soft", { width: w, height: d }, scene);
    p.rotation.x = Math.PI / 2;
    p.material = mat;
    p.isPickable = false;
    p.visibility = strength;
    return p;
  }

  // src/tabletop.ts
  var TOP = -15 + 9.4;
  var ease = (k) => {
    const t = Math.max(0, Math.min(1, k));
    return t * t * (3 - 2 * t);
  };
  function solid2(scene, color) {
    const m = new BABYLON.StandardMaterial("tt" + color, scene);
    m.diffuseColor = BABYLON.Color3.FromHexString(color);
    m.emissiveColor = m.diffuseColor.scale(0.18);
    m.specularColor = BABYLON.Color3.Black();
    return m;
  }
  function box(scene, w, h, d, m) {
    const b = BABYLON.MeshBuilder.CreateBox("tt", { width: w, height: h, depth: d }, scene);
    b.material = m;
    b.isPickable = false;
    return b;
  }
  function seat(F, kind, at, center) {
    const p = F.create(kind, randomOutfit());
    p.root.position.set(at[0], -15, at[1]);
    p.heading = p.root.rotation.y = Math.atan2(center[0] - at[0], center[1] - at[1]);
    p.sitting = true;
    p.pose = "sit";
    return p;
  }
  var BlockGame = class {
    constructor(scene, F, center, seats) {
      this.scene = scene;
      this.center = center;
      this.players = seats.map((s, i) => seat(F, [1, 3, 4][i % 3], s, center));
      const mats = [solid2(scene, "#e8bd7c"), solid2(scene, "#d9a862"), solid2(scene, "#c9955a")];
      for (let i = 0; i < 30; i++) this.blocks.push(box(scene, 3.9, 0.78, 1.26, mats[i % 3]));
      this.build();
    }
    scene;
    center;
    players;
    blocks = [];
    home = [];
    turn = 0;
    t = 0;
    moves = 0;
    moving = -1;
    from;
    to;
    topCount = 0;
    level = 10;
    falling = [];
    slot(level, s) {
      const along = level % 2 === 0, off = (s - 1) * 1.3;
      return { p: new BABYLON.Vector3(this.center[0] + (along ? 0 : off), TOP + 0.4 + level * 0.8, this.center[1] + (along ? off : 0)), y: along ? 0 : Math.PI / 2 };
    }
    build() {
      this.blocks.forEach((b, i) => {
        const s = this.slot(Math.floor(i / 3), i % 3);
        b.position.copyFrom(s.p);
        b.rotation.set(0, s.y, 0);
      });
      this.home = this.blocks.map((_, i) => ({ level: Math.floor(i / 3), s: i % 3 }));
      this.moves = 0;
      this.topCount = 0;
      this.level = 10;
      this.moving = -1;
      this.falling = [];
    }
    update(dt) {
      this.t += dt;
      if (this.falling.length) {
        this.blocks.forEach((b, i) => {
          const f = this.falling[i], floor = TOP + 0.4;
          if (b.position.y > floor + 0.01 || f.v.y > 0) {
            f.v.y -= 22 * dt;
            b.position.addInPlace(f.v.scale(dt));
            b.rotation.x += f.spin.x * dt;
            b.rotation.z += f.spin.z * dt;
            if (b.position.y <= floor) {
              b.position.y = floor;
              b.rotation.x = b.rotation.z = 0;
              f.v.set(0, 0, 0);
            }
          }
        });
        this.players.forEach((p) => {
          p.pose = "cheer";
        });
        if (this.t > 3) {
          this.build();
          this.t = 0;
          this.players.forEach((p) => {
            p.pose = "sit";
          });
        }
        return;
      }
      const who = this.players[this.turn % this.players.length];
      this.players.forEach((p) => {
        p.pose = p === who && this.t > 0.8 && this.t < 3.6 ? "reach" : p === who ? "sit" : "watch";
      });
      if (this.moving < 0 && this.t > 1.4) {
        const ids = this.home.map((h, i) => ({ h, i })).filter((e) => e.h.level < 7 && e.h.s !== 1 && this.home.filter((o) => o.level === e.h.level).length === 3);
        const pick2 = ids[Math.floor(rnd() * ids.length)];
        if (pick2) {
          this.moving = pick2.i;
          this.from = this.blocks[pick2.i].position.clone();
          const level = this.level, s = this.topCount;
          this.to = this.slot(level, s);
          this.home[pick2.i] = { level, s };
          if (++this.topCount === 3) {
            this.topCount = 0;
            this.level++;
          }
          this.moves++;
        }
      }
      if (this.moving >= 0) {
        const b = this.blocks[this.moving], k = this.t - 1.4;
        const out = this.from.clone();
        const along = Math.abs(Math.sin(b.rotation.y)) < 0.5;
        if (k < 0.8) {
          const d = (this.from.x >= this.center[0] ? 1 : -1) * 3.2 * ease(k / 0.8);
          if (along) out.x += d;
          else out.z += d * (who.root.position.z >= this.center[1] ? 1 : -1);
          b.position.copyFrom(out);
          this.pulled = out;
        } else {
          const up = ease((k - 0.8) / 1.2), mid = this.pulled;
          b.position.set(mid.x + (this.to.p.x - mid.x) * up, mid.y + (this.to.p.y - mid.y) * up + Math.sin(up * Math.PI) * 2, mid.z + (this.to.p.z - mid.z) * up);
          if (up > 0.5) b.rotation.y = this.to.y;
        }
      }
      if (this.t > 4) {
        this.t = 0;
        this.turn++;
        this.moving = -1;
        if (this.moves >= 7) this.falling = this.blocks.map((b) => ({ v: new BABYLON.Vector3((rnd() - 0.5) * 5, b.position.y > TOP + 3 ? rnd() * 2 : 0.1, (rnd() - 0.5) * 5), spin: { x: (rnd() - 0.5) * 6, z: (rnd() - 0.5) * 6 } }));
      }
    }
    pulled;
  };
  var BoardGame = class {
    constructor(scene, F, center, seats) {
      this.scene = scene;
      this.center = center;
      this.players = seats.map((s, i) => seat(F, [0, 2, 4][i % 3], s, center));
      const [cx, cz] = center;
      const t = new BABYLON.DynamicTexture("board", 700, scene, true), g = t.getContext();
      g.fillStyle = "#f4ecd8";
      g.fillRect(0, 0, 700, 700);
      const colors = ["#d9483b", "#e08a2e", "#e8c32e", "#3f9a5a", "#3f86c9", "#3f4fa0", "#8a4fa0", "#d96a93"];
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
        if (i && j && i < 6 && j < 6) continue;
        const x = i * 100, y = j * 100, corner = i % 6 === 0 && j % 6 === 0;
        g.fillStyle = corner ? "#bfe0cf" : "#fffaf0";
        g.fillRect(x, y, 100, 100);
        if (!corner) {
          g.fillStyle = colors[(i * 3 + j) % colors.length];
          g.fillRect(x, y, 100, 30);
        }
        g.strokeStyle = "#4a3326";
        g.lineWidth = 4;
        g.strokeRect(x, y, 100, 100);
      }
      g.fillStyle = "#2f5d50";
      g.textAlign = "center";
      g.font = "800 62px Georgia, serif";
      g.fillText("JURAGAN", 350, 320);
      g.fillText("KOTA", 350, 395);
      t.update();
      const bm = new BABYLON.StandardMaterial("boardm", scene);
      bm.diffuseTexture = t;
      bm.emissiveColor = new BABYLON.Color3(0.2, 0.19, 0.17);
      bm.specularColor = BABYLON.Color3.Black();
      const board = box(scene, 9.8, 0.25, 9.8, solid2(scene, "#2f5d50"));
      board.position.set(cx, TOP + 0.12, cz);
      const face2 = BABYLON.MeshBuilder.CreateGround("bf", { width: 9.7, height: 9.7 }, scene);
      face2.position.set(cx, TOP + 0.27, cz);
      face2.material = bm;
      face2.isPickable = false;
      const white = solid2(scene, "#fffaf0"), dot = solid2(scene, "#25282c");
      for (let i = 0; i < 2; i++) {
        const d = box(scene, 0.9, 0.9, 0.9, white);
        d.position.set(cx - 0.8 + i * 1.6, TOP + 0.75, cz - 1.4);
        this.dice.push(d);
        for (const [x, y, z] of [[0, 0.46, 0], [0.46, 0.18, 0.18], [0.46, -0.18, -0.18], [-0.18, 0.18, -0.46], [0.18, -0.18, -0.46], [0, -0.18, 0.46]]) {
          const p = box(scene, x === 0.46 ? 0.04 : 0.2, y === 0.46 ? 0.04 : 0.2, Math.abs(z) === 0.46 ? 0.04 : 0.2, dot);
          p.parent = d;
          p.position.set(x, y, z);
        }
      }
      ["#d9483b", "#3f63b5", "#e0a32e"].forEach((c, i) => {
        const p = BABYLON.MeshBuilder.CreateCylinder("pawn", { diameterTop: 0.15, diameterBottom: 0.8, height: 1.1 }, scene);
        p.material = solid2(scene, c);
        p.isPickable = false;
        const head = BABYLON.MeshBuilder.CreateSphere("ph", { diameter: 0.55, segments: 6 }, scene);
        head.parent = p;
        head.position.y = 0.6;
        head.material = p.material;
        this.pawns.push(p);
        this.cells.push(i * 8);
        this.put(i, i * 8);
      });
      const cash = ["#a9d5a0", "#f3c6c0", "#bcd6ee"].map((c) => solid2(scene, c));
      seats.forEach((s) => {
        const dx = s[0] - cx, dz = s[1] - cz, l = Math.hypot(dx, dz);
        for (let i = 0; i < 3; i++) {
          const n = box(scene, 1.5, 0.08, 0.8, cash[i]);
          n.position.set(cx + dx / l * 6 + (i - 1) * 0.35, TOP + 0.06 + i * 0.05, cz + dz / l * 6 + (i - 1) * 0.35);
          n.rotation.y = Math.atan2(dx, dz);
        }
      });
    }
    scene;
    center;
    players;
    dice = [];
    pawns = [];
    cells = [];
    houses = [];
    turn = 0;
    t = 0;
    steps = 0;
    rolled = false;
    /** posisi sel ke-i (0..23) mengelilingi papan */
    cell(i) {
      const n = (i % 24 + 24) % 24, side = Math.floor(n / 6), k = n % 6;
      const [u, v] = [[k, 0], [6, k], [6 - k, 6], [0, 6 - k]][side];
      return [this.center[0] + (u - 3) * 1.39, this.center[1] + (v - 3) * 1.39];
    }
    put(pawn, c, hop = 0) {
      const [x, z] = this.cell(c);
      this.pawns[pawn].position.set(x + (pawn - 1) * 0.2, TOP + 0.85 + hop, z + (pawn - 1) * 0.2);
    }
    update(dt) {
      this.t += dt;
      const n = this.turn % this.players.length, who = this.players[n];
      this.players.forEach((p) => {
        p.pose = p === who ? this.t < 1.4 ? "reach" : "sit" : "watch";
        p.say = "";
      });
      const rolling = this.t > 0.5 && this.t < 1.5;
      this.dice.forEach((d, i) => {
        if (rolling) {
          d.rotation.x += dt * (13 + i * 4);
          d.rotation.z += dt * (9 + i * 5);
          d.position.y = TOP + 0.75 + Math.abs(Math.sin((this.t - 0.5) * 9)) * (1.5 - this.t) * 2.4;
        } else {
          d.position.y = TOP + 0.72;
          d.rotation.x = Math.round(d.rotation.x / (Math.PI / 2)) * (Math.PI / 2);
          d.rotation.z = Math.round(d.rotation.z / (Math.PI / 2)) * (Math.PI / 2);
        }
      });
      if (this.t > 1.5 && !this.rolled) {
        this.rolled = true;
        this.steps = 2 + Math.floor(rnd() * 6);
      }
      if (this.t > 1.8 && this.steps) {
        const moved = (this.t - 1.8) / 0.3, done = Math.min(this.steps, Math.floor(moved));
        this.put(n, this.cells[n] + done, done < this.steps ? Math.abs(Math.sin(moved * Math.PI)) * 0.9 : 0);
        if (done === this.steps) {
          this.cells[n] = (this.cells[n] + this.steps) % 24;
          this.steps = 0;
          if (rnd() < 0.45) {
            const h = box(this.scene, 0.6, 0.6, 0.6, this.pawns[n].material), [x, z] = this.cell(this.cells[n]);
            h.position.set(x + 0.4, TOP + 0.55, z - 0.4);
            this.houses.push(h);
            who.say = "♥";
            if (this.houses.length > 9) this.houses.shift().dispose();
          }
        }
      }
      if (this.t > 4.6) {
        this.t = 0;
        this.turn++;
        this.rolled = false;
      }
    }
  };

  // src/library.ts
  var FLOOR = -15;
  var FAMILIES = [["#a9433a", "#c05a47", "#8d362f"], ["#2f6660", "#3f7f74", "#264f4b"], ["#c99a45", "#dcb35f", "#b0822f"], ["#3f5178", "#53678f", "#31405f"], ["#e9dfc8", "#d9ccb0", "#f3ecda"], ["#6f8760", "#879c74", "#59704d"]];
  function bookcases(_scene, box2, sign) {
    const unit = (wall, u, width, seed2, rows = 3, y0 = FLOOR) => {
      const H2 = rows * 8.6 + 1.6;
      const put = (len, h, depth, a, y, out, c, glow) => {
        if (wall === "B") box2(len, h, depth, u + a, y, -100 + out, c, glow);
        else box2(depth, h, len, wall === "L" ? -96 + out : 80 - out, y, u + a, c, glow);
      };
      put(width, H2, 0.4, 0, y0 + H2 / 2, 0.2, "#4a3022");
      for (const s of [-1, 1]) put(0.8, H2, 4.2, s * (width / 2 - 0.4), y0 + H2 / 2, 2.1, "#8a5a36");
      put(width + 1.2, 0.8, 5, 0, y0 + H2 + 0.2, 2.4, "#a9744a");
      put(width, 1.6, 4.6, 0, y0 + 0.8, 2.3, "#8a5a36");
      for (let row = 0; row < rows; row++) {
        const base = y0 + 1.6 + row * 8.6;
        if (row) put(width - 1.4, 0.6, 4.2, 0, base - 0.3, 2.1, "#a9744a");
        const inner = width - 2.4, decor = (row + seed2) % 4;
        const spare = 5.2, left = (row + seed2) % 2 === 0;
        let a = -inner / 2 + (left ? spare : 0);
        const end = inner / 2 - (left ? 0 : spare);
        for (let g = 0; a < end - 0.8; g++) {
          const fam = FAMILIES[(seed2 + row * 2 + g) % FAMILIES.length], tall = 5 + (seed2 + g + row) % 3 * 0.7;
          const count = 3 + Math.floor(rnd() * 3);
          for (let i = 0; i < count && a < end - 0.8; i++) {
            const w = 0.75 + i % 2 * 0.2, h = tall - i % 2 * 0.25;
            put(w - 0.08, h, 3, a + w / 2, base + h / 2, 1.9, fam[i % 3]);
            put(w - 0.08, 0.3, 0.1, a + w / 2, base + h * 0.76, 3.45, "#f1d99a", 0.35);
            a += w;
          }
          a += 0.35;
        }
        const d = (left ? -1 : 1) * (inner / 2 - spare / 2);
        if (decor === 0) {
          put(2.2, 2, 2.2, d, base + 1, 2.2, "#c56f48");
          for (const [dx, dy] of [[0, 3], [-0.9, 2.5], [0.9, 2.6], [0.2, 4.1]]) put(1.5, 1.5, 1.5, d + dx, base + dy, 2.2, "#4f8a55", 0.25);
        } else if (decor === 1) {
          for (let i = 0; i < 4; i++) put(4 - i * 0.5, 0.75, 3, d + i % 2 * 0.2, base + 0.4 + i * 0.77, 1.9, FAMILIES[(seed2 + i) % 6][0]);
        } else if (decor === 2) {
          put(3.6, 4.2, 0.4, d, base + 2.1, 1.4, "#d9a441", 0.3);
          put(2.8, 3.4, 0.1, d, base + 2.1, 1.65, "#f4ecd8", 0.3);
          put(1.8, 1.2, 0.1, d, base + 1.6, 1.72, "#6f9a8a", 0.3);
        } else {
          put(1.8, 0.5, 1.8, d, base + 0.25, 2.2, "#3a2a20");
          put(0.4, 2.2, 0.4, d, base + 1.5, 2.2, "#d9a441", 0.3);
          put(2.6, 2, 2.6, d, base + 3.3, 2.2, "#ffdf9e", 0.9);
        }
      }
      for (let i = 0, n = Math.floor(width / 3); i <= n; i++) {
        const a = -width / 2 + i * (width / n);
        put(0.6, 0.6, 0.6, a, y0 + H2 - 0.7 + Math.sin(i * 1.3) * 0.25, 4.7, "#ffd57d", 1);
      }
    };
    const poster = (wall, u, title, sub, color, y = FLOOR + 18) => {
      const p = sign(11, 14, 330, 420, (g) => {
        g.fillStyle = "#6b4429";
        g.fillRect(0, 0, 330, 420);
        g.fillStyle = color;
        g.fillRect(16, 16, 298, 388);
        g.fillStyle = "#fbf3df";
        g.textAlign = "center";
        g.font = "700 54px Georgia, serif";
        g.fillText(title, 165, 130);
        g.font = "30px Georgia, serif";
        g.fillText(sub, 165, 180);
        g.strokeStyle = "#fbf3df";
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(90, 270);
        g.lineTo(90, 320);
        g.quadraticCurveTo(165, 390, 240, 320);
        g.lineTo(240, 270);
        g.closePath();
        g.stroke();
        g.beginPath();
        g.arc(250, 298, 26, -1.4, 1.6);
        g.stroke();
      });
      if (wall === "B") {
        p.position.set(u, y, -99.6);
        p.rotation.y = Math.PI;
      } else {
        p.position.set(wall === "L" ? -95.6 : 79.8, y, u);
        p.rotation.y = wall === "L" ? -Math.PI / 2 : Math.PI / 2;
      }
    };
    [-82, -59, -36, 4, 27].forEach((z, i) => unit("L", z, 21, i));
    poster("L", -16, "Baca", "pelan-pelan", "#2f5d50");
    poster("L", 45, "Kopi", "hangat dulu", "#a9433a");
    [-70, -46, -22, 26, 50].forEach((x, i) => unit("B", x, 21, i + 2));
    poster("B", 2, "Main", "sambil ngopi", "#3f5178");
    unit("R", 48, 14, 1);
    [-14, -37, -60, -83].forEach((z, i) => unit("R", z, 21, i + 3));
    const up = FLOOR + 30;
    [-56, -36, 2].forEach((z, i) => unit("L", z, 18, i + 1, 2, up));
    [-70, -18, 36].forEach((x, i) => unit("B", x, 21, i + 4, 2, up));
    poster("R", 4, "Baca", "di atas", "#2f5d50", up + 13);
    poster("R", -32, "Main", "bareng", "#3f5178", up + 13);
    poster("R", 42, "Jakarta", "sore hari", "#a9433a", up + 13);
  }

  // src/weather.ts
  var KINDS = ["clear", "rain", "snow", "autumn"];
  var FLOOR2 = -15;
  var X = 130;
  var Z0 = 59;
  var Z1 = 142;
  var H = 70;
  var LOOK = {
    clear: { sky: "#9fd3f2", tint: "#ffd27a", tintA: 0.05, tree: "#55914f", hemi: 0.76, sun: 0.98, sunColor: "#ffe9bd" },
    rain: { sky: "#6f8293", tint: "#35506b", tintA: 0.24, tree: "#3d6e4c", hemi: 0.68, sun: 0.55, sunColor: "#c8d6ea" },
    snow: { sky: "#cfdbe6", tint: "#dbe9ff", tintA: 0.14, tree: "#e9f1f6", hemi: 0.76, sun: 0.7, sunColor: "#e6efff" },
    autumn: { sky: "#f0c79a", tint: "#ff9a3c", tintA: 0.11, tree: "#d8782c", hemi: 0.72, sun: 0.9, sunColor: "#ffd29a" }
  };
  var Weather = class {
    constructor(scene, tree, shops) {
      this.scene = scene;
      this.tree = tree;
      this.shops = shops;
      this.build();
    }
    scene;
    tree;
    shops;
    choice = "auto";
    kind = KINDS[Math.floor(Math.random() * KINDS.length)];
    /** 0..1 seberapa penuh efeknya; dipakai untuk transisi halus. */
    amount = 1;
    lights = null;
    next = null;
    timer = 80;
    t = 0;
    swarms = {};
    tint;
    snowMat;
    snow = [];
    puddleMat;
    puddles = [];
    litter = [];
    flat(name, color, alpha = 1) {
      const m = new BABYLON.StandardMaterial(name, this.scene);
      m.disableLighting = true;
      m.emissiveColor = BABYLON.Color3.FromHexString(color);
      m.alpha = alpha;
      m.backFaceCulling = false;
      return m;
    }
    swarm(mesh, color, alpha, n, speed, low, high) {
      mesh.material = this.flat("w" + color, color, alpha);
      mesh.isPickable = false;
      mesh.alwaysSelectAsActiveMesh = true;
      mesh.doNotSyncBoundingInfo = true;
      const items = Array.from({ length: n }, () => ({ x: rnd() * 2 * X - X, y: FLOOR2 + low + rnd() * (high - low), z: Z0 + rnd() * (Z1 - Z0), v: speed[0] + rnd() * (speed[1] - speed[0]), p: rnd() * 7, s: 0.7 + rnd() * 0.6 }));
      const buf = new Float32Array(n * 16);
      mesh.thinInstanceSetBuffer("matrix", buf, 16, false);
      mesh.setEnabled(false);
      return { mesh, buf, items };
    }
    build() {
      const B = BABYLON.MeshBuilder, s = this.scene;
      this.swarms.rain = this.swarm(B.CreateBox("rain", { width: 0.22, height: 3.2, depth: 0.22 }, s), "#d5e6fb", 0.75, 1100, [55, 75], 0, H);
      this.swarms.snow = this.swarm(B.CreateSphere("flake", { diameter: 0.85, segments: 3 }, s), "#ffffff", 0.95, 800, [4, 8], 0, H);
      this.swarms.autumn = this.swarm(B.CreateDisc("leaf", { radius: 0.9, tessellation: 4 }, s), "#e3852b", 1, 170, [3.5, 7], 0, 40);
      this.swarms.clear = this.swarm(B.CreateDisc("butterfly", { radius: 0.85, tessellation: 3 }, s), "#ffd23f", 1, 26, [1, 2], 5, 20);
      this.tint = B.CreatePlane("sky-tint", { width: 194, height: 53 }, s);
      this.tint.position.set(0, FLOOR2 + 26.5, 56.9);
      this.tint.isPickable = false;
      this.tint.material = this.flat("tint", "#ffffff", 0.1);
      const ground = (w, d, x, y, z, m) => {
        const p = B.CreateGround("wg", { width: w, height: d }, s);
        p.position.set(x, y, z);
        p.material = m;
        p.isPickable = false;
        return p;
      };
      this.snowMat = this.flat("snowg", "#f6f9ff", 0);
      this.snow.push(ground(340, 37.6, 0, FLOOR2 - 0.02, 75, this.snowMat), ground(340, 33.6, 0, FLOOR2 - 0.56, 113, this.snowMat));
      for (const x of this.shops) {
        const c = B.CreateBox("cap", { width: 29, height: 0.8, depth: 4.4 }, s);
        c.position.set(x, FLOOR2 + 13, 143.4);
        c.material = this.snowMat;
        c.isPickable = false;
        this.snow.push(c);
      }
      this.puddleMat = this.flat("puddle", "#8fb6d8", 0);
      for (let i = 0; i < 22; i++) {
        const road = i % 2 === 0, p = B.CreateDisc("pd", { radius: 2 + rnd() * 3, tessellation: 20 }, s);
        p.rotation.x = Math.PI / 2;
        p.scaling.y = 0.5 + rnd() * 0.3;
        p.position.set(-110 + i * 10.3 + rnd() * 5, road ? FLOOR2 - 0.55 : FLOOR2 + 0.01, road ? 101 + rnd() * 24 : 64 + rnd() * 24);
        p.material = this.puddleMat;
        p.isPickable = false;
        this.puddles.push(p);
      }
      const orange = ["#d9641f", "#e8a02e", "#b5471f"].map((c, i) => this.flat("lit" + i, c));
      for (let i = 0; i < 90; i++) {
        const p = B.CreateDisc("fallen", { radius: 0.6 + rnd() * 0.5, tessellation: 4 }, s);
        p.rotation.set(Math.PI / 2, rnd() * 3, 0);
        p.position.set(-110 + rnd() * 220, FLOOR2 + 0.02, 61 + rnd() * 30);
        p.material = orange[i % 3];
        p.isPickable = false;
        this.litter.push(p);
      }
      this.apply();
    }
    set(choice) {
      this.choice = choice;
      if (choice === "auto") this.timer = 60;
      else if (choice !== this.kind) this.next = choice;
      else this.next = null;
    }
    /** Cuaca baru yang berbeda (dipanggil tiap mulai pertandingan dan berkala). */
    shuffle() {
      if (this.choice !== "auto") return;
      const others = KINDS.filter((k) => k !== this.kind);
      this.next = others[Math.floor(Math.random() * others.length)];
      this.timer = 75 + Math.random() * 60;
    }
    get raining() {
      return this.kind === "rain" && this.amount > 0.3;
    }
    apply() {
      const L = LOOK[this.kind], a = this.amount, mix = (hex) => BABYLON.Color3.Lerp(BABYLON.Color3.FromHexString("#b7d6ea"), BABYLON.Color3.FromHexString(hex), a);
      const sky = mix(L.sky);
      this.scene.clearColor.set(sky.r, sky.g, sky.b, 1);
      this.tint.material.emissiveColor = BABYLON.Color3.FromHexString(L.tint);
      this.tint.material.alpha = L.tintA * a;
      const tree = BABYLON.Color3.Lerp(BABYLON.Color3.FromHexString("#55914f"), BABYLON.Color3.FromHexString(L.tree), a);
      this.tree.diffuseColor = tree;
      this.tree.emissiveColor = tree.scale(0.25);
      if (this.lights) {
        this.lights.hemi.intensity = 0.74 + (L.hemi - 0.74) * a;
        this.lights.sun.intensity = 0.9 + (L.sun - 0.9) * a;
        this.lights.sun.diffuse = BABYLON.Color3.Lerp(new BABYLON.Color3(1, 0.92, 0.8), BABYLON.Color3.FromHexString(L.sunColor), a);
      }
      const on2 = (list, v) => list.forEach((m) => m.setEnabled(v));
      this.snowMat.alpha = this.kind === "snow" ? 0.93 * a : 0;
      on2(this.snow, this.kind === "snow");
      this.puddleMat.alpha = this.kind === "rain" ? 0.6 * a : 0;
      on2(this.puddles, this.kind === "rain");
      on2(this.litter, this.kind === "autumn" && a > 0.5);
      for (const k of KINDS) this.swarms[k].mesh.setEnabled(k === this.kind && a > 0.05);
    }
    update(dt) {
      this.t += dt;
      if (this.choice === "auto" && !this.next && (this.timer -= dt) <= 0) this.shuffle();
      if (this.next) {
        this.amount -= dt / 2;
        if (this.amount <= 0) {
          this.amount = 0;
          this.kind = this.next;
          this.next = null;
        }
      } else if (this.amount < 1) this.amount = Math.min(1, this.amount + dt / 3);
      this.apply();
      const sw = this.swarms[this.kind];
      if (!sw.mesh.isEnabled()) return;
      const count = Math.ceil(sw.items.length * this.amount), m = BABYLON.Matrix.Identity(), q = BABYLON.Quaternion.Identity(), sc = new BABYLON.Vector3(), pos = new BABYLON.Vector3(), t = this.t;
      for (let i = 0; i < count; i++) {
        const f = sw.items[i];
        let x = f.x, y = f.y;
        if (this.kind === "clear") {
          f.x += Math.cos(t * 0.4 + f.p) * f.v * 3 * dt;
          x = f.x;
          y = f.y + Math.sin(t * 2 + f.p) * 1.6;
          sc.set(f.s * (0.3 + Math.abs(Math.sin(t * 11 + f.p))), f.s, 1);
          BABYLON.Quaternion.RotationYawPitchRollToRef(f.p, 0.4, 0, q);
        } else {
          f.y -= f.v * dt;
          if (f.y < FLOOR2) f.y += this.kind === "autumn" ? 40 : H;
          y = f.y;
          if (this.kind === "rain") {
            sc.set(1, f.s, 1);
            BABYLON.Quaternion.RotationYawPitchRollToRef(0, 0, 0.12, q);
            f.x -= f.v * 0.12 * dt;
            x = f.x;
          } else if (this.kind === "snow") {
            x = f.x + Math.sin(t * 1.3 + f.p) * 2;
            sc.setAll(f.s);
            BABYLON.Quaternion.RotationYawPitchRollToRef(0, 0, 0, q);
          } else {
            x = f.x + Math.sin(t * 1.7 + f.p) * 4;
            f.x += 3 * dt;
            sc.setAll(f.s);
            BABYLON.Quaternion.RotationYawPitchRollToRef(t * 2 + f.p, Math.sin(t * 3 + f.p), t + f.p, q);
          }
        }
        if (f.x < -X) f.x += 2 * X;
        else if (f.x > X) f.x -= 2 * X;
        pos.set(x, y, f.z);
        BABYLON.Matrix.ComposeToRef(sc, q, pos, m);
        m.copyToArray(sw.buf, i * 16);
      }
      sw.mesh.thinInstanceCount = count;
      sw.mesh.thinInstanceBufferUpdated("matrix");
    }
  };

  // src/city.ts
  var FLOOR3 = -15;
  var SHOPS = [-153, -119, -85, -51, -17, 17, 51, 85, 119, 153];
  var tube = (scene, path, radius, color) => paintMesh(BABYLON.MeshBuilder.CreateTube("t", { path: path.map((p) => new BABYLON.Vector3(...p)), radius, tessellation: 8, cap: 3 }, scene), color);
  var ball = (scene, d, p, color, seg = 8) => {
    const m = BABYLON.MeshBuilder.CreateSphere("b", { diameterX: d[0], diameterY: d[1], diameterZ: d[2], segments: seg }, scene);
    m.position.set(...p);
    return paintMesh(m, color);
  };
  function street(scene, k) {
    k.box(340, 1, 38, 0, FLOOR3 - 0.6, 75, "#c4bbae", 0.2);
    for (let x = -168, i = 0; x <= 168; x += 8, i++) for (let z = 60, j = 0; z <= 92; z += 8, j++) if ((i + j) % 2) k.box(7.7, 0.06, 7.7, x, FLOOR3 - 0.095, z, "#b3a999", 0.2);
    k.box(340, 0.1, 2.4, 0, FLOOR3 - 0.06, 78.2, "#e8b52e", 0.35);
    for (let x = -168; x <= 168; x += 3) k.box(1.8, 0.1, 0.45, x, FLOOR3 - 0.02, 78.2, "#c99518", 0.3);
    for (let x = -168, i = 0; x <= 168; x += 6, i++) k.box(5.9, 1.3, 2, x, FLOOR3 - 0.35, 95, i % 2 ? "#f1efe8" : "#26282b", 0.3);
    k.box(340, 1, 34, 0, FLOOR3 - 1.1, 113, "#44474d", 0.12);
    for (let x = -166; x <= 166; x += 14) k.box(7, 0.1, 0.8, x, FLOOR3 - 0.58, 113, "#f2ead0", 0.6);
    for (const z of [97.2, 128.8]) k.box(340, 0.1, 0.6, 0, FLOOR3 - 0.58, z, "#e8c23a", 0.45);
    for (const x of [-124, -40, 68, 140]) {
      k.cyl(5, 0.12, x, FLOOR3 - 0.57, 119, "#2f3237");
      k.cyl(3.6, 0.14, x, FLOOR3 - 0.56, 119, "#55595f");
    }
    k.box(340, 1.3, 2, 0, FLOOR3 - 0.35, 131, "#c9c6bd", 0.25);
    k.box(340, 1, 18, 0, FLOOR3 - 0.6, 141, "#aaa294", 0.2);
    const mat2 = litMaterial(scene);
    const leaves = k.mat("#55914f", 0.25), crowns = [], wood = [];
    for (const x of [-90, -48, 34, 84]) {
      wood.push(slab(scene, rr(x, FLOOR3 + 1.1, 6, 2.4, 0.6), 89.8, 94.2, "#8d7b68", 0.6), slab(scene, rr(x, FLOOR3 + 2.4, 6.6, 0.6, 0.25), 89.4, 94.6, "#b3a08a", 0.25));
      wood.push(tube(scene, [[x, FLOOR3 + 2, 92], [x + 0.4, FLOOR3 + 8, 92], [x - 0.1, FLOOR3 + 14, 92]], 0.7, "#6b4429"));
      for (const [dx, dz] of [[-2.6, 0.5], [2.8, -0.4], [0.3, 1.8]]) wood.push(tube(scene, [[x + 0.3, FLOOR3 + 10, 92], [x + dx * 0.6, FLOOR3 + 13.5, 92 + dz * 0.6], [x + dx, FLOOR3 + 16, 92 + dz]], 0.32, "#6b4429"));
      for (const [dx, dy, dz, d] of [[0, 19.5, 0, 7.6], [-3.3, 17.2, 0.6, 5.4], [3.4, 17.6, -0.5, 5.6], [0.6, 16.4, 2.4, 5], [-0.8, 16.8, -2.4, 4.8], [1.8, 21.6, 0.4, 4.6], [-2.2, 21, -0.3, 4.4]]) {
        const b = BABYLON.MeshBuilder.CreateIcoSphere("leaf", { radius: d / 2, subdivisions: 3, flat: true }, scene);
        b.position.set(x + dx, FLOOR3 + dy, 92 + dz);
        b.rotation.set(rnd() * 3, rnd() * 3, 0);
        crowns.push(b);
      }
      for (let i = 0; i < 6; i++) wood.push(ball(scene, [1.8, 1.2, 1.8], [x - 2.2 + i * 0.9, FLOOR3 + 2.9, 90.4 + i % 2 * 3], i % 3 ? "#4f8a48" : "#d8607a", 5));
    }
    merge(crowns, leaves);
    for (const x of [-116, -68, -12, 58, 112]) {
      wood.push(tube(scene, [[x, FLOOR3, 93], [x, FLOOR3 + 24, 93], [x, FLOOR3 + 29, 93.6], [x, FLOOR3 + 31, 96], [x, FLOOR3 + 30.8, 99]], 0.45, "#3b4248"));
      wood.push(tube(scene, [[x, FLOOR3, 93], [x, FLOOR3 + 3, 93]], 0.85, "#2c3238"), ball(scene, [2.4, 1.1, 3.4], [x, FLOOR3 + 30.7, 99.4], "#3b4248"));
      k.box(1.6, 0.3, 2.4, x, FLOOR3 + 30.1, 99.4, "#ffe9a8", 0.95);
    }
    const gx = 10, gz = 91.5;
    wood.push(slab(scene, rr(gx, FLOOR3 + 5.4, 11, 4.6, 0.5), gz - 1.8, gz + 1.8, "#2f8f8a", 0.35), slab(scene, rr(gx, FLOOR3 + 8, 11.6, 0.6, 0.2), gz - 2, gz + 2, "#f4efe4", 0.2));
    wood.push(slab(scene, rr(gx - 1.6, FLOOR3 + 10, 6, 3.2, 0.4), gz - 1.5, gz + 1.5, "#bfe3ec", 0.3), slab(scene, rr(gx, FLOOR3 + 14.6, 12.6, 1, 0.5), gz - 2.4, gz + 2.4, "#c23b30", 0.5));
    for (const dx of [-5, 5]) wood.push(tube(scene, [[gx + dx, FLOOR3 + 8, gz], [gx + dx, FLOOR3 + 14.4, gz]], 0.22, "#3b4248"));
    wood.push(ball(scene, [2.6, 2.4, 2.6], [gx + 3, FLOOR3 + 9.3, gz], "#c9ced4", 10), tube(scene, [[gx + 5.4, FLOOR3 + 6, gz], [gx + 8, FLOOR3 + 6.6, gz]], 0.25, "#6b4429"));
    for (const dx of [-3.6, 3.6]) {
      const w = BABYLON.MeshBuilder.CreateTorus("gw", { diameter: 3.6, thickness: 0.55, tessellation: 20 }, scene);
      w.position.set(gx + dx, FLOOR3 + 2, gz - 2.1);
      w.rotation.x = Math.PI / 2;
      wood.push(paintMesh(w, "#2a2e35"));
    }
    merge(wood, mat2);
    const s = k.sign(9, 2.4, 384, 102, (g) => {
      g.fillStyle = "#f4efe4";
      g.fillRect(0, 0, 384, 102);
      g.fillStyle = "#c23b30";
      g.font = "800 58px system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("BAKSO MALANG", 192, 54, 370);
    });
    s.position.set(gx, FLOOR3 + 5.4, gz - 1.9);
  }
  var shade = (hex, k) => "#" + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("");
  function facade(g, W, H2, name, wall, trim, i) {
    const U = 12, y = (h) => H2 - h * U;
    const rect = (x, top, w, h, c, r = 0) => {
      g.fillStyle = c;
      g.beginPath();
      g.roundRect(x, top, w, h, r);
      g.fill();
    };
    rect(0, 0, W, H2, wall);
    for (let row = 0; row < H2; row += 14) rect(0, row, W, 2, shade(wall, 0.95));
    rect(0, 0, W, 12, shade(trim, 1.1));
    rect(0, 12, W, 6, shade(wall, 0.78));
    for (const x of [0, W - 14]) rect(x, 0, 14, H2, shade(wall, 0.86));
    const floors = Math.max(0, Math.floor((H2 / U - 19) / 8.5) + 1);
    for (let f = 0; f < floors; f++) {
      const base = 19.5 + f * 8.5, top = y(base + 6);
      if (base + 6 > H2 / U - 1.5) break;
      for (let c = 0; c < 3; c++) {
        const x = 36 + c * 122, arch = (i + f) % 3 === 0 ? 34 : 6;
        rect(x - 6, top - 6, 96, 6 * U + 12, "#f7f2e6", arch);
        const gl2 = g.createLinearGradient(x, top, x + 84, top + 72);
        gl2.addColorStop(0, "#9cc4d6");
        gl2.addColorStop(0.5, "#4d7288");
        gl2.addColorStop(1, "#2f4d62");
        g.fillStyle = gl2;
        g.beginPath();
        g.roundRect(x, top, 84, 72, arch - 3);
        g.fill();
        rect(x + 40, top, 4, 72, "#f7f2e6");
        rect(x, top + 30, 84, 4, "#f7f2e6");
        if ((c + f + i) % 4 === 1) {
          rect(x + 2, top + 2, 36, 68, "#e9b86a");
          rect(x + 46, top + 2, 36, 68, "#e9b86a");
        }
        if ((c + i) % 2 === 0) for (const side of [-18, 90]) {
          rect(x + side, top, 10, 72, trim);
          for (let s = 6; s < 70; s += 9) rect(x + side + 1, top + s, 8, 2, shade(trim, 0.65));
        }
        rect(x - 10, top + 76, 104, 7, shade(wall, 0.72));
        if ((c + f * 2 + i) % 3 === 0) {
          rect(x + 8, top + 84, 68, 12, "#a9573a", 3);
          for (let p = 0; p < 6; p++) {
            g.fillStyle = p % 2 ? "#4f8a48" : "#d8607a";
            g.beginPath();
            g.arc(x + 16 + p * 11, top + 83, 7, 0, 7);
            g.fill();
          }
        }
        if ((c * 2 + f + i) % 5 === 2) {
          rect(x + 18, top + 84, 50, 24, "#eef0f2", 4);
          for (let s = 4; s < 22; s += 5) rect(x + 24, top + 84 + s, 38, 2, "#aab2ba");
        }
      }
    }
    rect(14, y(10.6), W - 28, 10.6 * U, shade(trim, 0.55));
    const gl = g.createLinearGradient(0, y(10), 0, H2);
    gl.addColorStop(0, "#ffe9b8");
    gl.addColorStop(1, "#f2b96a");
    for (const [x, w] of [[24, 130], [242, 130]]) {
      g.fillStyle = gl;
      g.fillRect(x, y(9.4), w, 8.6 * U);
      for (let s = 0; s < 3; s++) {
        const sy = y(7.2 - s * 2.6);
        rect(x + 6, sy + 16, w - 12, 4, "#7a4a2c");
        for (let p = 0; p < 7; p++) rect(x + 10 + p * 16.5, sy + 16 - (10 + (p * 7 + s * 5 + i) % 4 * 4), 12, 10 + (p * 7 + s * 5 + i) % 4 * 4, ["#d9483b", "#2f7d6d", "#3f63b5", "#e0a32e", "#f4efe4"][(p + s + i) % 5], 3);
      }
      g.fillStyle = "rgba(255,255,255,.28)";
      g.beginPath();
      g.moveTo(x + 16, y(9.4));
      g.lineTo(x + 52, y(9.4));
      g.lineTo(x + 14, H2 - 10);
      g.lineTo(x, H2 - 10);
      g.lineTo(x, y(6));
      g.fill();
      g.strokeStyle = "#f7f2e6";
      g.lineWidth = 6;
      g.strokeRect(x, y(9.4), w, 8.6 * U);
    }
    rect(170, y(9.4), 56, 9.4 * U, "#6b4429", 5);
    rect(178, y(8.8), 40, 50, "#bfe0ea", 4);
    rect(212, y(4.6), 7, 16, "#e8c56f", 3);
    rect(18, y(16.8), W - 36, 5 * U, trim, 12);
    g.strokeStyle = "#fff3d6";
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(25, y(16.8) + 7, W - 50, 5 * U - 14, 8);
    g.stroke();
    g.fillStyle = "#fff8e6";
    g.font = "800 34px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(name, W / 2, y(14.3) + 2, W - 70);
  }
  function awning(scene, x, color) {
    const parts = [], n = 10, w = 30, y1 = FLOOR3 + 12.8, y0 = FLOOR3 + 10.9, z1 = 146.6, z0 = 141.2;
    for (let i = 0; i < n; i++) {
      const a = x - w / 2 + i * w / n, b = a + w / n, c = i % 2 ? "#f7f0e0" : color;
      const quad = (p) => {
        const m2 = colored(scene, p, [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2], c);
        const nn = m2.getVerticesData(BABYLON.VertexBuffer.NormalKind);
        for (let q = 0; q < nn.length; q += 3) {
          nn[q] = 0;
          nn[q + 1] = 0.75;
          nn[q + 2] = -0.66;
        }
        m2.setVerticesData(BABYLON.VertexBuffer.NormalKind, nn);
        parts.push(m2);
      };
      quad([a, y0, z0, b, y0, z0, b, y1, z1, a, y1, z1]);
      const flap = [a, y0, z0], tri = [];
      for (let k = 0; k <= 6; k++) flap.push(a + (b - a) * k / 6, y0 - 0.5 - Math.sin(k / 6 * Math.PI) * 0.8, z0);
      flap.push(b, y0, z0);
      for (let k = 1; k < flap.length / 3 - 1; k++) tri.push(0, k, k + 1, 0, k + 1, k);
      const m = colored(scene, flap, tri, c);
      m.setVerticesData(BABYLON.VertexBuffer.NormalKind, flap.map((_v, q) => q % 3 === 1 ? 0.75 : q % 3 === 2 ? -0.66 : 0));
      parts.push(m);
    }
    return parts;
  }
  function city(scene, k) {
    const shops = [
      ["WARTEG BAHARI", "#efdfae", "#2f6f4f"],
      ["APOTEK SEHAT", "#d5e8e1", "#1f7a6b"],
      ["BAKSO & MIE", "#f2cfa6", "#b23a30"],
      ["TOKO BUKU", "#cfd9ec", "#31405f"],
      ["MARTABAK 88", "#f6dc95", "#8d362f"],
      ["RM PADANG", "#eccbb8", "#7a2e22"],
      ["FOTOKOPI", "#ded8ca", "#3f5178"],
      ["ES TEH JUARA", "#d5e6bd", "#4f7a3a"],
      ["PANGKAS RAMBUT", "#e0cfe6", "#5b3f7a"],
      ["PULSA & HP", "#f5d8c8", "#c05a2f"]
    ];
    const mat2 = litMaterial(scene), deco = [];
    SHOPS.forEach((x, i) => {
      const [name, wall, trim] = shops[i], h = [35, 40, 30, 35, 30, 23, 20, 28, 40, 35][i];
      k.box(33, h, 7, x, FLOOR3 + h / 2, 151, shade(wall, 0.88), 0.35);
      const f = k.sign(33, h, 396, h * 12, (g) => facade(g, 396, h * 12, name, wall, trim, i));
      f.position.set(x, FLOOR3 + h / 2, 147.4);
      if (i % 3 === 0) {
        deco.push(slab(scene, [[x - 17.5, FLOOR3 + h], [x + 17.5, FLOOR3 + h], [x + 13, FLOOR3 + h + 5], [x - 13, FLOOR3 + h + 5]], 146, 155.5, "#b5533a", 0.5));
        for (let t = 1; t < 5; t++) deco.push(slab(scene, rr(x, FLOOR3 + h + t, 34.5 - t * 2.1, 0.22, 0.08), 145.85, 146.2, "#8f3b28", 0.06));
        deco.push(slab(scene, rr(x, FLOOR3 + h + 5.2, 27, 0.8, 0.35), 145.8, 155.7, "#8f3b28", 0.3));
      } else {
        deco.push(slab(scene, rr(x, FLOOR3 + h + 0.6, 34, 1.5, 0.5), 145.8, 155.5, trim, 0.5), slab(scene, rr(x, FLOOR3 + h + 2, 30, 1.4, 0.4), 147, 155, shade(wall, 0.95), 0.4));
        if (i % 3 === 1) {
          for (const dx of [-2, 2]) deco.push(tube(scene, [[x + 8 + dx, FLOOR3 + h + 2, 151], [x + 8 + dx, FLOOR3 + h + 4.5, 151]], 0.3, "#6b7178"));
          const t = BABYLON.MeshBuilder.CreateCylinder("toren", { diameter: 6.4, height: 6, tessellation: 20 }, scene);
          t.position.set(x + 8, FLOOR3 + h + 7.4, 151);
          deco.push(paintMesh(t, "#f08c2e"));
          deco.push(ball(scene, [6.4, 2.2, 6.4], [x + 8, FLOOR3 + h + 10.4, 151], "#f08c2e", 12), ball(scene, [2, 0.8, 2], [x + 8, FLOOR3 + h + 11.5, 151], "#c76a18"));
        } else {
          deco.push(tube(scene, [[x - 9, FLOOR3 + h + 2, 150], [x - 9, FLOOR3 + h + 4.5, 150]], 0.3, "#6b7178"), ball(scene, [5, 5, 1.1], [x - 9, FLOOR3 + h + 6, 149.6], "#dfe3e7", 12), tube(scene, [[x - 9, FLOOR3 + h + 6, 149], [x - 9, FLOOR3 + h + 6, 147.4]], 0.15, "#6b7178"));
        }
      }
      for (const dx of [-16.4, 16.4]) deco.push(tube(scene, [[x + dx, FLOOR3, 147], [x + dx, FLOOR3 + 17.4, 147]], 0.45, shade(wall, 0.72)));
      deco.push(...awning(scene, x, trim));
    });
    merge(deco, mat2);
    skyline(scene, k);
    monas(scene, k);
    for (let i = 0; i < 16; i++) {
      const x = -20 + i * 9 + rnd() * 5, z = 170 + rnd() * 7;
      k.cyl(1.2, 8, x, FLOOR3 + 4, z, "#6b4429");
      for (const [dx, dy, d] of [[0, 10, 8], [-2.8, 8, 5.5], [2.8, 8.4, 6]]) {
        const b = BABYLON.MeshBuilder.CreateIcoSphere("far", { radius: d / 2 + rnd(), subdivisions: 2, flat: true }, scene);
        b.position.set(x + dx, FLOOR3 + dy, z);
        b.material = k.mat("#4f8a55", 0.3);
        b.isPickable = false;
        b.freezeWorldMatrix();
      }
    }
  }
  function skyline(scene, k) {
    const looks = [
      ["#3e6187", "#c4e4f6", "#5d93bb", 0],
      ["#75818d", "#eef5f8", "#9db3c4", 1],
      ["#2f5e60", "#bfe9dd", "#4f9a92", 2],
      ["#8a7360", "#ffe9bf", "#c79a70", 0],
      ["#46507a", "#d8ddf8", "#7a86bd", 3]
    ];
    const mats = looks.map(([base, hi, lo, pat], i) => {
      const t = new BABYLON.DynamicTexture("tw" + i, { width: 256, height: 512 }, scene, true), g = t.getContext();
      const gr = g.createLinearGradient(0, 0, 256, 512);
      gr.addColorStop(0, hi);
      gr.addColorStop(0.45, lo);
      gr.addColorStop(0.55, hi);
      gr.addColorStop(1, lo);
      g.fillStyle = gr;
      g.fillRect(0, 0, 256, 512);
      g.fillStyle = base;
      g.strokeStyle = base;
      if (pat === 0) {
        for (let y = 0; y < 512; y += 32) g.fillRect(0, y, 256, 7);
        for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 5, 512);
      }
      if (pat === 1) for (let y = 0; y < 512; y += 32) {
        g.fillRect(0, y, 256, 13);
        for (let x = 0; x < 256; x += 64) g.fillRect(x, y, 3, 32);
      }
      if (pat === 2) {
        for (let x = 0; x < 256; x += 32) {
          g.fillRect(x, 0, 11, 512);
          g.fillStyle = "rgba(255,255,255,.5)";
          g.fillRect(x + 11, 0, 3, 512);
          g.fillStyle = base;
        }
        for (let y = 0; y < 512; y += 64) g.fillRect(0, y, 256, 4);
      }
      if (pat === 3) {
        g.lineWidth = 5;
        for (let d = -512; d < 768; d += 64) {
          g.beginPath();
          g.moveTo(d, 0);
          g.lineTo(d + 256, 512);
          g.moveTo(d + 256, 0);
          g.lineTo(d, 512);
          g.stroke();
        }
      }
      for (let n = 0; n < 34; n++) {
        g.fillStyle = "rgba(255,231,160,.85)";
        g.fillRect(6 + Math.floor(rnd() * 8) * 32, 9 + Math.floor(rnd() * 16) * 32, 22, 19);
      }
      t.update();
      const m = new BABYLON.StandardMaterial("twm" + i, scene);
      m.disableLighting = true;
      m.emissiveTexture = t;
      return m;
    });
    const tier = (x, y, z, w, h, d, style, round = false) => {
      let b;
      if (round) {
        b = BABYLON.MeshBuilder.CreateCylinder("tower", { diameter: w, height: h, tessellation: 24, faceUV: [new BABYLON.Vector4(0, 0, 0, 0), new BABYLON.Vector4(0, 0, 3, h / 70), new BABYLON.Vector4(0, 0, 0, 0)], cap: 3 }, scene);
      } else {
        const uv = [w, w, d, d].map((s) => new BABYLON.Vector4(0, 0, s / 30, h / 70)).concat([new BABYLON.Vector4(0, 0, 0.02, 0.02), new BABYLON.Vector4(0, 0, 0.02, 0.02)]);
        b = BABYLON.MeshBuilder.CreateBox("tower", { width: w, height: h, depth: d, faceUV: uv, wrap: true }, scene);
      }
      b.position.set(x, y + h / 2, z);
      b.material = mats[style];
      b.isPickable = false;
      b.freezeWorldMatrix();
      k.box(round ? w * 0.74 : w + 1, 1.4, round ? w * 0.74 : d + 1, x, y + h + 0.7, z, "#dfe4e8", 0.55);
    };
    const towers = [
      [-205, 215, 30, 120, 1, 0],
      [-168, 190, 26, 92, 0, 1],
      [-134, 230, 30, 165, 2, 2],
      [-102, 185, 24, 78, 3, 0],
      [-72, 212, 28, 140, 4, 3],
      [-40, 188, 22, 90, 1, 2],
      [-12, 235, 30, 175, 0, 1],
      [16, 196, 22, 68, 3, 0],
      [88, 190, 24, 104, 2, 1],
      [118, 225, 30, 170, 4, 0],
      [150, 188, 26, 84, 1, 3],
      [182, 215, 30, 135, 0, 2],
      [216, 195, 28, 100, 3, 1]
    ];
    for (const [x, z, w, h, st, shape] of towers) {
      tier(x, FLOOR3, z, w + 6, 16, 20, (st + 1) % 5);
      let top = FLOOR3 + h;
      if (shape === 0) {
        tier(x, FLOOR3 + 16, z, w, h - 16, 16, st);
      }
      if (shape === 1) {
        tier(x, FLOOR3 + 16, z, w, h * 0.55, 16, st);
        tier(x, FLOOR3 + 17.4 + h * 0.55, z, w * 0.76, h * 0.3, 13, st);
        tier(x, FLOOR3 + 18.8 + h * 0.85, z, w * 0.5, h * 0.18, 10, st);
        top = FLOOR3 + h * 1.03 + 20;
      }
      if (shape === 2) {
        tier(x, FLOOR3 + 16, z, w * 0.86, h - 16, w * 0.86, st, true);
        k.box(w * 0.35, 4, w * 0.35, x, top + 3, z, "#c9ced4", 0.5);
        top += 4;
      }
      if (shape === 3) {
        for (const dx of [-w * 0.27, w * 0.27]) tier(x + dx, FLOOR3 + 16, z, w * 0.44, h - (dx < 0 ? 16 : 30), 15, st);
        k.box(w * 0.2, 2.5, 8, x, FLOOR3 + h * 0.6, z, "#c9ced4", 0.55);
      }
      k.box(0.7, 14, 0.7, x, top + 8, z, "#aeb6be", 0.6);
      k.box(1.6, 1.6, 1.6, x, top + 15.5, z, "#d9483b", 0.9);
    }
  }
  function monas(scene, k) {
    const x = 50, z = 200;
    const frustum = (bottom, top, h, y, color, glow = 0.6) => {
      const m = BABYLON.MeshBuilder.CreateCylinder("monas", { diameterBottom: bottom * Math.SQRT2, diameterTop: top * Math.SQRT2, height: h, tessellation: 4 }, scene);
      m.position.set(x, FLOOR3 + y + h / 2, z);
      m.rotation.y = Math.PI / 4;
      m.convertToFlatShadedMesh();
      m.material = k.mat(color, glow);
      m.isPickable = false;
      m.freezeWorldMatrix();
    };
    frustum(32, 30, 3, 0, "#c9c5b9");
    frustum(25, 23, 2.4, 3, "#dedad0");
    frustum(8, 7, 8, 5.4, "#e9e5da");
    frustum(9, 19, 4.6, 13.4, "#f1ede2");
    frustum(20, 20, 1, 18, "#d8d3c6");
    frustum(5.2, 2.2, 27, 19, "#f8f5ec", 0.68);
    frustum(5.4, 5.4, 1.1, 46, "#efece2");
    frustum(2.6, 2.2, 1.6, 47.1, "#d8d3c6");
    const flame = (d, h, dx, dy, color) => {
      const m = BABYLON.MeshBuilder.CreateSphere("flame", { diameter: d, segments: 8 }, scene);
      const p = m.getVerticesData(BABYLON.VertexBuffer.PositionKind);
      for (let i = 0; i < p.length; i += 3) {
        const t = p[i + 1] / d + 0.5;
        const s = 1 - Math.max(0, t - 0.45) * 1.55;
        p[i] = p[i] * s + Math.sin(t * 7) * 0.25 * t;
        p[i + 2] *= s;
        p[i + 1] *= h / d;
      }
      m.setVerticesData(BABYLON.VertexBuffer.PositionKind, p);
      m.position.set(x + dx, FLOOR3 + 48.7 + dy, z);
      m.material = k.mat(color, 0.9);
      m.isPickable = false;
    };
    flame(4, 8.4, 0, 3.6, "#f2a81e");
    flame(2.8, 6, -1.3, 2.6, "#f6c233");
    flame(2.6, 5.4, 1.4, 2.3, "#f6c233");
    flame(2.2, 4.6, 0, 1.9, "#ffe27a");
  }

  // src/vehicles.ts
  var GLASS = "#5f8298";
  var SHINE = "#b9dbe8";
  var DARK = "#2a2e35";
  var CHROME = "#d9dde2";
  function vehicle(scene, kind, color) {
    const node = new BABYLON.TransformNode(kind, scene), mat2 = litMaterial(scene), B = [];
    const s = (o, z0, z1, c, bevel = 0.25) => B.push(slab(scene, o, z0, z1, c, bevel));
    const both = (o, half, c, t = 0.12) => {
      for (const k of [-1, 1]) s(o, k * half - t / 2, k * half + t / 2, c, 0.03);
    };
    const label = (text, w, h, x, y, z, bg, fg) => {
      const tex2 = new BABYLON.DynamicTexture("v" + text, { width: 256, height: Math.round(256 * h / w) }, scene, true), g = tex2.getContext(), H2 = Math.round(256 * h / w);
      g.fillStyle = bg;
      g.fillRect(0, 0, 256, H2);
      g.fillStyle = fg;
      g.font = `800 ${Math.round(H2 * 0.68)}px system-ui, sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(text, 128, H2 / 2 + 1, 244);
      tex2.update();
      let m = scene.getMaterialByName("vl" + text);
      if (!m) {
        m = new BABYLON.StandardMaterial("vl" + text, scene);
        m.disableLighting = true;
        m.emissiveTexture = tex2;
      }
      const p = BABYLON.MeshBuilder.CreatePlane("lb", { width: w, height: h }, scene);
      p.material = m;
      p.parent = node;
      p.position.set(x, y, z);
      p.isPickable = false;
      return p;
    };
    const wheels = [];
    const axle = (x, r, half, thick) => {
      const parts = [], add = (m2, c, z) => {
        paintMesh(m2, c);
        m2.position.z = z;
        m2.rotation.x = Math.PI / 2;
        parts.push(m2);
      };
      for (const k of half ? [-1, 1] : [0]) {
        const z = k * half, out = k || 1;
        add(BABYLON.MeshBuilder.CreateTorus("t", { diameter: r * 2 - thick, thickness: thick, tessellation: 24 }, scene), "#24262b", z);
        add(BABYLON.MeshBuilder.CreateCylinder("h", { diameter: r * 2 - thick * 1.6, height: thick * 0.7, tessellation: 20 }, scene), CHROME, z);
        for (const face2 of half ? [out] : [-1, 1]) {
          for (let i = 0; i < 5; i++) {
            const m2 = BABYLON.MeshBuilder.CreateBox("sp", { width: r * 1.05, height: 0.1, depth: 0.22 }, scene);
            paintMesh(m2, "#7d848d");
            m2.position.z = z + face2 * thick * 0.38;
            m2.rotation.z = i * Math.PI / 5;
            parts.push(m2);
          }
          add(BABYLON.MeshBuilder.CreateSphere("c", { diameterX: r * 0.5, diameterY: thick * 0.3, diameterZ: r * 0.5, segments: 6 }, scene), "#4a5058", z + face2 * thick * 0.42);
        }
      }
      const m = merge(parts, mat2);
      const pivot = new BABYLON.TransformNode("axle", scene);
      pivot.parent = node;
      pivot.position.set(x, r, 0);
      m.parent = pivot;
      wheels.push(pivot);
    };
    const arch = (x, r, half) => both(rr(x, r + 1.2, r * 2.4, r * 1.9, [0.05, 0.05, r * 1.15, r * 1.15]), half, DARK);
    let radius = 2.3;
    if (kind === "sedan" || kind === "taksi" || kind === "mpv") {
      const mpv = kind === "mpv";
      s(rr(0, 4.1, 20.4, 4.4, [1.2, 1.3, 2, 1.7]), -4.2, 4.2, color, 0.7);
      if (mpv) {
        s([[-10, 5.8], [5.6, 5.8], [3.4, 10], [2.2, 10.7], [-8.6, 10.7], [-9.6, 9.8]], -4, 4, color, 0.8);
        both([[-9.1, 6.6], [-5.2, 6.6], [-5.2, 9.7], [-8.4, 9.7]], 4.03, GLASS);
        both(rr(-2.6, 8.15, 4.3, 3.1, 0.35), 4.03, GLASS);
        both([[0.1, 6.6], [4.6, 6.6], [3, 9.7], [0.1, 9.7]], 4.03, GLASS);
      } else {
        s([[-7, 5.8], [4.8, 5.8], [2.2, 9.6], [0.9, 10.2], [-3.8, 10.2], [-5.2, 9.5]], -3.8, 3.8, color, 0.8);
        both([[-5.6, 6.5], [-1.2, 6.5], [-1.2, 9.3], [-4.3, 9.3]], 3.83, GLASS);
        both([[-0.6, 6.5], [3.8, 6.5], [1.8, 9.3], [-0.6, 9.3]], 3.83, GLASS);
      }
      const front = mpv ? [[5.55, 6.4], [5.95, 6.4], [3.75, 9.9], [3.4, 9.75]] : [[4.75, 6.3], [5.2, 6.3], [2.6, 9.5], [2.2, 9.35]];
      s(front, -3.2, 3.2, SHINE, 0.08);
      both([[2.2, 6.9], [2.6, 6.9], [1.5, 8.6], [1.1, 8.6]], mpv ? 4.1 : 3.9, SHINE, 0.05);
      both(rr(0, 2.55, 19.4, 0.7, 0.3), 4.22, DARK);
      both(rr(-0.6, 4.4, 0.18, 2.6, 0.05), 4.22, DARK, 0.06);
      both(rr(1.2, 5.3, 1.3, 0.35, 0.15), 4.24, CHROME);
      both(rr(-4.2, 5.3, 1.3, 0.35, 0.15), 4.24, CHROME);
      for (const k of [-1, 1]) {
        s(rr(10.05, 4.9, 0.6, 1.2, 0.3), k * 2.7 - 0.9, k * 2.7 + 0.9, "#fff3b8", 0.2);
        s(rr(-10.05, 5, 0.55, 1.3, 0.25), k * 2.9 - 0.8, k * 2.9 + 0.8, "#d6362c", 0.2);
        s(rr(mpv ? 4.9 : 4.2, 6.6, 0.8, 0.8, 0.35), k * 4.5 - 0.35, k * 4.5 + 0.35, color, 0.25);
      }
      s(rr(10.1, 3.2, 0.5, 1.2, 0.2), -2.4, 2.4, DARK, 0.15);
      s(rr(10.3, 2.5, 0.7, 0.9, 0.3), -4, 4, CHROME, 0.3);
      s(rr(-10.3, 2.5, 0.7, 0.9, 0.3), -4, 4, CHROME, 0.3);
      if (kind === "taksi") {
        s(rr(-1.5, 10.8, 3.6, 1.3, 0.5), -1.6, 1.6, "#ffd23f", 0.3);
        for (const k of [-1, 1]) {
          const p = label("TAKSI", 3.2, 0.95, -1.5, 10.8, k * 1.66, "#ffd23f", "#23252b");
          if (k > 0) p.rotation.y = Math.PI;
        }
      }
      for (const x of [-6.3, 6.3]) {
        arch(x, radius, 4.2);
        axle(x, radius, 4.15, 1.3);
      }
    } else if (kind === "angkot") {
      s(rr(0, 6.8, 19, 9.4, [1, 1.6, 3.2, 1.4]), -4.2, 4.2, color, 0.8);
      both(rr(-5.4, 8.8, 5.6, 3.2, 0.5), 4.23, GLASS);
      both(rr(5.3, 8.8, 4, 3.2, [0.4, 0.4, 1.6, 0.4]), 4.23, GLASS);
      both(rr(0.4, 6.4, 4.4, 8, 0.3), 4.23, DARK);
      both(rr(0.4, 9, 3.6, 2.2, 0.3), 4.3, "#8a5a36");
      both(rr(0, 5.4, 18.6, 0.6, 0.2), 4.32, "#ffd23f");
      both(rr(0, 2.7, 18, 0.7, 0.3), 4.25, DARK);
      s([[8.9, 7.4], [9.55, 7.4], [9, 10.2], [8.4, 10.5]], -3.4, 3.4, SHINE, 0.1);
      for (const k of [-1, 1]) {
        s(rr(9.5, 4.6, 0.5, 1.2, 0.3), k * 2.8 - 0.8, k * 2.8 + 0.8, "#fff3b8", 0.2);
        s(rr(-9.55, 5, 0.4, 2, 0.2), k * 3.4 - 0.45, k * 3.4 + 0.45, "#d6362c", 0.15);
        s(rr(7.6, 8, 0.6, 1.4, 0.25), k * 4.6 - 0.3, k * 4.6 + 0.3, DARK, 0.2);
      }
      s(rr(9.7, 2.8, 0.6, 1, 0.3), -4, 4, DARK, 0.3);
      s(rr(-9.7, 2.8, 0.6, 1, 0.3), -4, 4, DARK, 0.3);
      for (const x of [-6, 5.5]) s(rr(-0.5 + x * 0.6, 11.9, 0.4, 0.8, 0.1), -3, 3, DARK, 0.1);
      s(rr(-0.5, 12.3, 11, 0.35, 0.15), -3.2, 3.2, CHROME, 0.12);
      for (const k of [-1, 1]) {
        const p = label("01  KOTA - GLODOK", 8, 1.2, -5.4, 6.4, k * 4.45, "#f4efe4", "#23252b");
        if (k > 0) p.rotation.y = Math.PI;
      }
      for (const x of [-6, 6]) {
        arch(x, radius, 4.2);
        axle(x, radius, 4.15, 1.3);
      }
    } else if (kind === "bus") {
      radius = 2.7;
      s(rr(0, 9, 45, 13, [1, 1.2, 3, 2]), -4.8, 4.8, "#f4f3ef", 1);
      s(rr(0, 4.6, 45.2, 4.2, [1, 1.2, 0.4, 0.4]), -4.85, 4.85, "#1f5fa8", 0.4);
      for (let i = 0; i < 6; i++) both(rr(-18.2 + i * 6.3, 10.8, 5.6, 4.6, 0.6), 4.82, GLASS);
      for (let i = 0; i < 6; i++) both([[-19.6 + i * 6.3, 9.2], [-18.9 + i * 6.3, 9.2], [-17.4 + i * 6.3, 12.4], [-18.1 + i * 6.3, 12.4]], 4.9, SHINE, 0.04);
      both(rr(19.4, 8.2, 4.4, 10, 0.5), 4.86, DARK);
      both(rr(18.4, 9.2, 1.7, 7, 0.3), 4.94, GLASS, 0.04);
      both(rr(20.4, 9.2, 1.7, 7, 0.3), 4.94, GLASS, 0.04);
      both(rr(-3, 7.6, 38, 0.8, 0.3), 4.9, "#d9342b");
      both([[-22, 3], [-12, 3], [-8, 6.6], [-22, 6.6]], 4.92, "#f08c2e", 0.04);
      s(rr(22.4, 10.2, 0.5, 6, 0.25), -3.9, 3.9, SHINE, 0.15);
      for (const k of [-1, 1]) {
        s(rr(22.5, 4.6, 0.5, 1.3, 0.3), k * 3.3 - 0.8, k * 3.3 + 0.8, "#fff3b8", 0.2);
        s(rr(-22.5, 5.4, 0.4, 2.2, 0.2), k * 4 - 0.45, k * 4 + 0.45, "#d6362c", 0.15);
        s(rr(23.2, 11, 0.6, 2.2, 0.3), k * 5.2 - 0.3, k * 5.2 + 0.3, DARK, 0.2);
      }
      s(rr(-6, 16, 14, 1.6, 0.6), -3.2, 3.2, "#c9ced4", 0.5);
      s(rr(10, 15.8, 6, 1.1, 0.4), -2.6, 2.6, "#c9ced4", 0.4);
      for (const k of [-1, 1]) {
        const p = label("BLOK M  -  KOTA", 13, 1.6, 4, 14.2, k * 4.95, "#1b1e24", "#ffb02e");
        if (k > 0) p.rotation.y = Math.PI;
      }
      for (const x of [-14.5, 12.5]) {
        arch(x, radius, 4.83);
        axle(x, radius, 4.75, 1.6);
      }
    } else {
      radius = 2;
      s([[-4.6, 2.4], [-0.6, 2.4], [-0.9, 4.6], [-5.2, 4.8]], -1.1, 1.1, color, 0.6);
      s(rr(0.6, 2.3, 3.2, 0.9, 0.3), -1, 1, DARK, 0.3);
      s([[1.8, 2], [3.4, 2.4], [3.9, 6.6], [2.9, 6.9]], -1.1, 1.1, color, 0.55);
      s(rr(-2.9, 5.05, 4.8, 0.8, 0.4), -0.85, 0.85, "#23252b", 0.3);
      s(rr(3.6, 6.9, 1.4, 1.2, 0.5), -0.8, 0.8, color, 0.4);
      s(rr(4.35, 6.9, 0.35, 0.7, 0.17), -0.45, 0.45, "#fff3b8", 0.15);
      s([[3, 3.2], [3.45, 3.2], [3.6, 6], [3.15, 6]], -0.35, 0.35, DARK, 0.15);
      s([[3.2, 6.9], [3.7, 7.1], [2.3, 8.1], [1.85, 7.9]], -0.35, 0.35, DARK, 0.12);
      s(rr(2, 7.95, 0.4, 0.4, 0.18), -2.1, 2.1, DARK, 0.1);
      s(rr(-5.3, 4.2, 0.4, 0.9, 0.2), -0.6, 0.6, "#d6362c", 0.15);
      axle(-4.3, radius, 0, 0.9);
      axle(4.2, radius, 0, 0.9);
    }
    merge(B, mat2, node);
    const sh = softShadow(scene, kind === "bus" ? 54 : kind === "ojol" ? 13 : 25, kind === "ojol" ? 6 : 13, 0.9);
    sh.parent = node;
    sh.position.set(0, 0.08, 0);
    return { node, wheels, radius };
  }

  // src/scenery.ts
  var FLOOR4 = -15;
  var UP = 30;
  var STAIR = { x0: 18, x1: 56, z: 50.8, w: 9.5 };
  var DOOR = { x: 6, z: 56, hinge: -3, w: 18 };
  var CASHIER = [70, 22];
  var COUNTER_SPOT = [51, 20];
  var AISLE = 20;
  var MACHINE_Z = 10;
  var face = (from, to) => Math.atan2(to[0] - from[0], to[1] - from[1]);
  var Scenery = class {
    constructor(scene) {
      this.scene = scene;
      scene.clearColor = new BABYLON.Color4(0.72, 0.84, 0.92, 1);
      this.people = new PeopleFactory(scene);
      this.room();
      this.mezzanine();
      this.stairs();
      this.entrance();
      this.shelves();
      this.counter();
      this.furniture();
      const kit = { box: this.box.bind(this), cyl: this.cylinder.bind(this), sign: this.sign.bind(this), mat: this.mat.bind(this) };
      street(scene, kit);
      city(scene, kit);
      this.flush();
      this.traffic();
      this.populate();
      this.shadows();
      this.steam();
      this.weather = new Weather(scene, this.mat("#55914f", 0.25), SHOPS);
    }
    scene;
    mats = /* @__PURE__ */ new Map();
    batches = /* @__PURE__ */ new Map();
    cars = [];
    riders = [];
    people;
    walkers = [];
    patrons = [];
    visitors = [];
    cashier;
    seats = [
      { at: [-53, 32], table: [-64, 32], via: [[46, AISLE], [-53, AISLE]], busy: false },
      // kursi lantai 2: lorong → kaki tangga → naik → koridor mezanin
      { at: [73, 15, UP], table: [73, 24], via: [[46, AISLE], [16, AISLE], [16, STAIR.z], [STAIR.x0, STAIR.z], [STAIR.x1, STAIR.z, UP], [62, STAIR.z, UP], [62, 15, UP]], busy: false }
    ];
    weather;
    onWeather = () => {
    };
    blockGame;
    boardGame;
    door;
    bell;
    bellT = 9;
    spawnIn = 1.5;
    visitCount = 0;
    level = 0;
    hold = 0;
    onBell = () => {
    };
    onGasp = () => {
    };
    onBrew = () => {
    };
    puffs = [];
    brewing = false;
    steamT = 0;
    mat(color, glow = 0.12) {
      const k = color + glow;
      let m = this.mats.get(k);
      if (!m) {
        m = new BABYLON.StandardMaterial("c" + k, this.scene);
        m.diffuseColor = BABYLON.Color3.FromHexString(color);
        m.emissiveColor = m.diffuseColor.scale(glow);
        m.specularColor = BABYLON.Color3.Black();
        this.mats.set(k, m);
      }
      return m;
    }
    /** Kotak statis; digabung per warna agar ringan. */
    box(w, h, d, x, y, z, color, glow) {
      const b = BABYLON.MeshBuilder.CreateBox("s", { width: w, height: h, depth: d }, this.scene);
      b.position.set(x, y, z);
      b.isPickable = false;
      const m = this.mat(color, glow);
      (this.batches.get(m) || this.batches.set(m, []).get(m)).push(b);
      return b;
    }
    flush() {
      for (const [m, list] of this.batches) {
        const mesh = list.length > 1 ? BABYLON.Mesh.MergeMeshes(list, true, true) : list[0];
        mesh.material = m;
        mesh.isPickable = false;
        mesh.freezeWorldMatrix();
      }
      this.batches.clear();
    }
    /** Bidang bergambar (papan nama, jendela gedung, bayangan). */
    sign(w, h, px, py, draw, alpha = false) {
      const t = new BABYLON.DynamicTexture("d", { width: px, height: py }, this.scene, true);
      draw(t.getContext());
      t.update();
      t.hasAlpha = alpha;
      const p = BABYLON.MeshBuilder.CreatePlane("sg", { width: w, height: h }, this.scene);
      const m = new BABYLON.StandardMaterial("sm", this.scene);
      m.disableLighting = true;
      m.emissiveTexture = t;
      m.backFaceCulling = false;
      if (alpha) {
        m.opacityTexture = t;
      }
      p.material = m;
      p.isPickable = false;
      return p;
    }
    room() {
      for (let i = 0; i < 24; i++) this.box(8, 0.4, 156, -92 + i * 8, FLOOR4 - 0.2, -22, ["#805838", "#754f32", "#89603f"][i % 3], 0.02);
      this.box(2, 59, 156, -97, FLOOR4 + 29.5, -22, "#d8cbb5");
      this.box(2, 59, 156, 81, FLOOR4 + 29.5, -22, "#d8cbb5");
      this.box(196, 59, 2, 0, FLOOR4 + 29.5, -101, "#d8cbb5");
      this.box(184, 1, 160, -8, 44.5, -23, "#d9c29a", 0.4);
      for (let x = -96; x <= 80; x += 22) this.box(1.8, 2.4, 156, x, 42.8, -22, "#6b4429", 0.3);
      for (const z of [-84, -52, -20, 12, 44]) this.box(178, 1.8, 1.8, -8, 41.8, z, "#7d5232", 0.3);
      for (let x = -96; x <= 80; x += 22) for (const z of [-20, 44]) this.box(1.2, 4, 1.2, x, 39.4, z, "#6b4429", 0.3);
      const Z = DOOR.z, frame = "#263b36";
      for (const x of [-96, -76, -57, -38, -20, DOOR.hinge - 0.6, DOOR.hinge + DOOR.w + 0.6, 34, 54, 76, 96]) this.box(1.1, 53, 1.2, x, FLOOR4 + 26.5, Z, frame, 0.3);
      this.box(92, 1.6, 1.6, -50, FLOOR4 + 0.8, Z, frame, 0.3);
      this.box(81, 1.6, 1.6, 56, FLOOR4 + 0.8, Z, frame, 0.3);
      this.box(DOOR.w + 2, 1, 1.4, DOOR.x, FLOOR4 + 31, Z, frame, 0.3);
      this.box(194, 1.2, 1.3, 0, FLOOR4 + UP, Z, frame, 0.3);
      this.box(194, 6, 1.4, 0, 41, Z, "#c9b79b");
      for (let x = -94; x <= 94; x += 4.2) this.box(3.8, 1.2, 3, x, 37.6, Z - 1.4, "#b5533a", 0.35).rotation.x = -0.35;
      const s = this.sign(30, 7.5, 768, 192, (g) => {
        g.fillStyle = "#263b36";
        g.beginPath();
        g.roundRect(0, 0, 768, 192, 34);
        g.fill();
        g.fillStyle = "#f3e7cf";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = "700 92px Georgia, serif";
        g.fillText("Kopi & Buku", 384, 100);
      }, true);
      s.position.set(-32, 23, Z - 1);
      for (const [x, z, y, top] of [[-24, 36, 23, 43], [40, 30, 23, 43], [-44, -46, 23, 43], [0, -60, 23, 43], [42, -46, 23, 43], [66, 8, 10.6, FLOOR4 + UP - 1], [66, 32, 10.6, FLOOR4 + UP - 1], [73, 24, 37, 43], [73, -48, 37, 43], [-40, -86, 37, 43], [-84, 20, 37, 43]]) {
        this.box(0.25, top - y, 0.25, x, (top + y) / 2, z, "#2b2b2b");
        const shade2 = BABYLON.MeshBuilder.CreateCylinder("lamp", { diameterTop: 1.5, diameterBottom: 6, height: 3 }, this.scene);
        shade2.position.set(x, y, z);
        shade2.material = this.mat("#2f5d50", 0.35);
        shade2.isPickable = false;
        const bulb = BABYLON.MeshBuilder.CreateSphere("bulb", { diameter: 2.1 }, this.scene);
        bulb.position.set(x, y - 1.3, z);
        bulb.material = this.mat("#ffdf9e", 1);
        bulb.isPickable = false;
      }
      for (const [x, z] of [[-86, 46], [72, 49], [-86, -90], [72, -90], [-76, 50]]) {
        this.box(6, 8, 6, x, FLOOR4 + 4, z, "#b8673f");
        for (let i = 0; i < 12; i++) {
          const l = BABYLON.MeshBuilder.CreateSphere("leaf", { diameter: 3.5 + rnd() * 2.5, segments: 5 }, this.scene);
          l.position.set(x + rnd() * 6 - 3, FLOOR4 + 10 + rnd() * 10, z + rnd() * 6 - 3);
          l.material = this.mat(i % 2 ? "#3f7d4a" : "#5a9a57");
          l.isPickable = false;
        }
      }
    }
    /** Lantai 2: mezanin di sisi kanan, belakang, dan kiri, lengkap dengan tiang dan pagar. */
    mezzanine() {
      const y = FLOOR4 + UP, deck = "#8a5f3d", dark = "#4a3022";
      const slab2 = (x0, x1, z0, z1) => this.box(x1 - x0, 1.2, z1 - z0, (x0 + x1) / 2, y - 0.6, (z0 + z1) / 2, deck, 0.14);
      slab2(56, 80, -100, 56);
      slab2(-96, 56, -100, -68);
      slab2(-96, -68, -68, 56);
      this.box(0.8, 2.2, 124, 56, y - 1.1, -6, dark, 0.2);
      this.box(124, 2.2, 0.8, -6, y - 1.1, -68, dark, 0.2);
      this.box(0.8, 2.2, 124, -68, y - 1.1, -6, dark, 0.2);
      for (const [x, z] of [[57, -66], [57, -33], [57, -1], [57, 41], [-69, -66], [-24, -69], [20, -69], [-69, -30], [-69, 10], [-69, 46]]) this.box(1.5, UP - 1, 1.5, x, FLOOR4 + (UP - 1) / 2, z, dark, 0.2);
      const rail = (x0, z0, x1, z1) => {
        const len = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(len / 6);
        for (let i = 0; i <= n; i++) this.box(0.45, 7, 0.45, x0 + (x1 - x0) * i / n, y + 3.5, z0 + (z1 - z0) * i / n, "#2b2b2b", 0.2);
        this.box(x0 === x1 ? 0.9 : len, 0.7, x0 === x1 ? len : 0.9, (x0 + x1) / 2, y + 7.2, (z0 + z1) / 2, "#b98352", 0.25);
      };
      rail(56.4, -68, 56.4, 45);
      rail(-68, -68.4, 56, -68.4);
      rail(-68.4, -68, -68.4, 55);
    }
    /** Tangga kayu terbuka di sepanjang jendela, dari lantai dasar ke mezanin kanan. */
    stairs() {
      const n = 19, run = (STAIR.x1 - STAIR.x0) / n, rise = UP / n, ang = Math.atan2(UP, STAIR.x1 - STAIR.x0), len = Math.hypot(UP, STAIR.x1 - STAIR.x0);
      const mx = (STAIR.x0 + STAIR.x1) / 2, half = STAIR.w / 2;
      for (let i = 0; i < n; i++) this.box(run + 0.5, 0.6, STAIR.w, STAIR.x0 + (i + 0.5) * run, FLOOR4 + (i + 0.5) * rise - 0.4, STAIR.z, i % 2 ? "#a9744a" : "#9c6a43", 0.2);
      for (const z of [STAIR.z - half, STAIR.z + half]) this.box(len, 1.6, 0.6, mx, FLOOR4 + UP / 2 - 1.1, z, "#4a3022", 0.2).rotation.z = ang;
      this.box(len, 0.7, 0.9, mx, FLOOR4 + UP / 2 + 7.2, STAIR.z - half, "#b98352", 0.25).rotation.z = ang;
      for (let i = 0; i <= n; i += 3) this.box(0.45, 7.4, 0.45, STAIR.x0 + i * run, FLOOR4 + i * rise + 3.5, STAIR.z - half, "#2b2b2b", 0.2);
    }
    entrance() {
      const root = this.door = new BABYLON.TransformNode("door", this.scene);
      root.position.set(DOOR.hinge, FLOOR4, DOOR.z);
      const part = (w2, h, x, y, color, d = 0.8, alpha = 1) => {
        const b2 = BABYLON.MeshBuilder.CreateBox("dp", { width: w2, height: h, depth: d }, this.scene);
        b2.parent = root;
        b2.position.set(x, y, 0);
        b2.isPickable = false;
        if (alpha < 1) {
          const m = new BABYLON.StandardMaterial("glass", this.scene);
          m.diffuseColor = new BABYLON.Color3(0.7, 0.88, 0.92);
          m.emissiveColor = new BABYLON.Color3(0.25, 0.32, 0.34);
          m.alpha = alpha;
          b2.material = m;
        } else b2.material = this.mat(color, 0.3);
      };
      const w = DOOR.w;
      for (const x of [0.7, w - 0.7]) part(1.4, 30, x, 15, "#a9794e");
      for (const y of [0.9, 10, 29.2]) part(w - 2.8, 1.6, w / 2, y, "#a9794e");
      part(w - 2.8, 18, w / 2, 19.8, "", 0.2, 0.22);
      part(w - 2.8, 7.6, w / 2, 5.4, "#8d5c3a", 0.5);
      part(0.9, 3, w - 2.4, 13.5, "#f0c25a", 1.8);
      const sg = this.sign(7, 2.8, 250, 100, (g) => {
        g.fillStyle = "#fdf6e6";
        g.beginPath();
        g.roundRect(0, 0, 250, 100, 18);
        g.fill();
        g.fillStyle = "#2f7d6d";
        g.font = "800 52px system-ui";
        g.textAlign = "center";
        g.fillText("BUKA", 125, 68);
      }, true);
      sg.parent = root;
      sg.position.set(w / 2, 21, -0.6);
      this.box(0.4, 0.4, 3, DOOR.x, FLOOR4 + 33.4, DOOR.z - 1.8, "#5b3922");
      const b = this.bell = new BABYLON.TransformNode("bell", this.scene);
      b.position.set(DOOR.x, FLOOR4 + 33.2, DOOR.z - 3);
      const cone = BABYLON.MeshBuilder.CreateCylinder("bc", { diameterTop: 1, diameterBottom: 3.2, height: 2.6 }, this.scene);
      cone.parent = b;
      cone.position.y = -1.5;
      cone.material = this.mat("#e3b341", 0.45);
      cone.isPickable = false;
      const ball2 = BABYLON.MeshBuilder.CreateSphere("bs", { diameter: 0.9 }, this.scene);
      ball2.parent = b;
      ball2.position.y = -3.1;
      ball2.material = this.mat("#8a6a1f", 0.3);
      ball2.isPickable = false;
    }
    shelves() {
      bookcases(this.scene, (w, h, d, x, y, z, c, g) => this.box(w, h, d, x, y, z, c, g), (w, h, px, py, draw) => this.sign(w, h, px, py, draw));
    }
    counter() {
      const top = FLOOR4 + 9.5, wood = "#6b4228", chrome = "#c9ced4", black = "#25282c", red = "#b23a30";
      this.box(8, 8.6, 34, 62, FLOOR4 + 4.3, 20, wood);
      for (let z = 4.4; z <= 36; z += 2.6) this.box(0.5, 7.8, 1.5, 57.8, FLOOR4 + 4.1, z, z % 5.2 < 2.6 ? "#96603a" : "#83522f");
      this.box(0.7, 0.7, 34, 56.6, FLOOR4 + 1.6, 20, "#d9a441", 0.3);
      this.box(10.4, 0.9, 36, 62, top - 0.45, 20, "#2f2621");
      this.box(4.6, 4.2, 9, 63.4, top + 2.6, MACHINE_Z, red, 0.2);
      this.box(5, 0.8, 9.4, 63.4, top + 5.1, MACHINE_Z, chrome, 0.25);
      this.box(5, 0.6, 9.4, 63.4, top + 0.3, MACHINE_Z, chrome, 0.25);
      this.box(0.3, 1.6, 7.4, 61, top + 3.4, MACHINE_Z, chrome, 0.3);
      for (const z of [MACHINE_Z - 2.2, MACHINE_Z + 2.2]) {
        this.cylinder(1.8, 0.9, 60.8, top + 2.3, z, chrome);
        this.box(2.2, 0.45, 0.6, 59.6, top + 2.1, z, black);
        this.cylinder(1.2, 1.1, 60.8, top + 1.15, z, "#fffaf0");
      }
      for (let i = 0; i < 4; i++) this.cylinder(1.3, 1.2, 63.4, top + 6.1, MACHINE_Z - 3 + i * 2, "#fffaf0");
      this.box(2.8, 3.4, 2.6, 62.5, top + 1.7, 17.5, black);
      this.cylinder(2.6, 2.6, 62.5, top + 4.7, 17.5, "#7a4a2a");
      this.cylinder(2.9, 0.4, 62.5, top + 6.2, 17.5, black);
      this.box(4.6, 0.4, 8, 61.6, top + 0.2, 27, chrome);
      for (let i = 0; i < 3; i++) {
        const z = 24.6 + i * 2.4;
        this.cylinder(1.9, 1.1, 61.6, top + 0.95, z, ["#8a4b2a", "#f2c7a0", "#e9a3b0"][i]);
        this.cylinder(0.6, 0.5, 61.6, top + 1.75, z, "#d9342b");
      }
      const glass = BABYLON.MeshBuilder.CreateBox("pastry", { width: 4.4, height: 3, depth: 7.8 }, this.scene);
      glass.position.set(61.6, top + 1.9, 27);
      glass.isPickable = false;
      const gm = new BABYLON.StandardMaterial("pg", this.scene);
      gm.diffuseColor = new BABYLON.Color3(0.8, 0.93, 0.97);
      gm.emissiveColor = new BABYLON.Color3(0.3, 0.36, 0.4);
      gm.alpha = 0.22;
      glass.material = gm;
      this.box(1, 0.3, 1.6, 60, top + 0.15, 33.5, black);
      this.box(0.35, 2.4, 3.4, 60, top + 1.9, 33.5, black);
      this.box(0.1, 1.9, 2.9, 59.8, top + 1.9, 33.5, "#8fd0c0", 0.7);
      this.cylinder(1.6, 2, 59.5, top + 1, 21.5 + 8.5, "#bfe0ee");
      for (const y of [FLOOR4 + 11, FLOOR4 + 16.5]) {
        this.box(3.2, 0.5, 38, 78.4, y, 20, "#a9794e");
        for (let z = 3; z <= 37; z += 2.6) {
          if (y > FLOOR4 + 12) {
            const c = ["#c8742c", "#9a2f3c", "#5d7b4e", "#e7dcc4"][Math.floor(rnd() * 4)];
            this.cylinder(1.5, 2.8, 78.4, y + 1.65, z, c);
            this.cylinder(0.6, 1, 78.4, y + 3.5, z, black);
          } else this.cylinder(1.6, 1.7, 78.4, y + 1.1, z, ["#fffaf0", "#d9483b", "#2f7d6d"][Math.floor(rnd() * 3)]);
        }
      }
      const menu = this.sign(20, 11, 512, 282, (g) => {
        g.fillStyle = "#233a33";
        g.fillRect(0, 0, 512, 282);
        g.strokeStyle = "#a9794e";
        g.lineWidth = 16;
        g.strokeRect(0, 0, 512, 282);
        g.fillStyle = "#f3eee0";
        g.textAlign = "center";
        g.font = "700 40px Georgia, serif";
        g.fillText("Menu", 256, 58);
        g.font = "28px Georgia, serif";
        ["Espresso  18K", "Kopi susu  22K", "Cappuccino  25K", "Teh melati  15K", "Kue cokelat  25K"].forEach((t, i) => g.fillText(t, 256, 102 + i * 38));
      });
      menu.scaling.set(0.9, 0.73, 1);
      menu.position.set(79.8, FLOOR4 + 24.6, 20);
      menu.rotation.y = Math.PI / 2;
      const k = this.sign(18, 2.3, 640, 82, (g) => {
        g.fillStyle = "#f4ead8";
        g.beginPath();
        g.roundRect(0, 0, 640, 82, 16);
        g.fill();
        g.fillStyle = "#3a2416";
        g.font = "700 58px Georgia, serif";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText("BARISTA BAR", 320, 45);
      }, true);
      k.position.set(55.4, FLOOR4 + UP - 1.1, 20);
      k.rotation.y = Math.PI / 2;
    }
    shadows() {
      const put = (x, z, w, d = w, v = 1, h = 0) => {
        const p = softShadow(this.scene, w, d, v);
        p.position.set(x, FLOOR4 + h + 0.06, z);
        p.freezeWorldMatrix();
      };
      put(0, 0, 40, 40, 0.9);
      for (const p of this.patronPlan) put(p.at[0], p.at[1], 11, 11, 1, p.at[2] || 0);
      for (const s of this.seats) put(s.at[0], s.at[1], 11, 11, 1, s.at[2] || 0);
      for (const [x, z, h] of this.tables) put(x, z, 19, 19, 1, h || 0);
      put(-24, 36, 21);
      put(40, 30, 21);
      put(61, 20, 22, 46);
      put(37, STAIR.z, 46, 14, 0.8);
      for (const [x, z] of [[-88, 46], [88, 46], [-88, -90], [88, -90], [-42, 50]]) put(x, z, 13);
      put(-93, -22, 16, 150, 0.8);
      put(0, -97, 170, 16, 0.8);
    }
    steam() {
      const m = new BABYLON.StandardMaterial("steam", this.scene);
      m.disableLighting = true;
      m.emissiveColor = new BABYLON.Color3(1, 1, 1);
      m.alpha = 0.4;
      for (let i = 0; i < 10; i++) {
        const p = BABYLON.MeshBuilder.CreateSphere("puff", { diameter: 1.6, segments: 6 }, this.scene);
        p.material = m;
        p.isPickable = false;
        p.metadata = { t: i / 10 };
        p.setEnabled(false);
        this.puffs.push(p);
      }
    }
    cylinder(d, h, x, y, z, color) {
      const c = BABYLON.MeshBuilder.CreateCylinder("s", { diameter: d, height: h, tessellation: 20 }, this.scene);
      c.position.set(x, y, z);
      c.isPickable = false;
      const m = this.mat(color);
      (this.batches.get(m) || this.batches.set(m, []).get(m)).push(c);
    }
    stool([x, z, h = 0]) {
      const y = FLOOR4 + h;
      this.cylinder(6.4, 0.9, x, y + 5.4, z, "#2f5d50");
      this.cylinder(1.2, 5, x, y + 2.5, z, "#3a2a20");
      this.cylinder(4.4, 0.5, x, y + 0.25, z, "#3a2a20");
    }
    table([x, z, h = 0], d = 12) {
      const y = FLOOR4 + h;
      this.cylinder(d, 0.8, x, y + 9, z, "#c08a58");
      this.cylinder(d / 9, 8.6, x, y + 4.3, z, "#3a2a20");
      this.cylinder(d / 2, 0.6, x, y + 0.3, z, "#3a2a20");
    }
    patronPlan = [];
    tables = [];
    furniture() {
      const plan = [
        // lantai dasar
        [[-64, 32], "x", ["drink", null]],
        [[-44, -46], "x", ["chat", "drink"]],
        [[0, -60], "x", ["read", null]],
        [[42, -46], "x", ["drink", "chat"]],
        [[-30, -85], "x", [null, null]],
        [[30, -85], "x", [null, null]],
        [[68, -24], "z", [null, null]],
        [[68, -56], "z", [null, null]],
        // lantai 2
        [[73, 24, UP], "z", [null, "read"]],
        [[73, -16, UP], "z", [null, null]],
        [[73, -48, UP], "z", ["chat", "drink"]],
        [[-40, -86, UP], "x", ["drink", null]],
        [[10, -86, UP], "x", [null, null]],
        [[-84, -20, UP], "z", [null, null]],
        [[-84, 20, UP], "z", [null, null]]
      ];
      for (const [t, axis, poses] of plan) {
        const [x, z, h = 0] = t;
        this.table(t);
        this.tables.push(t);
        poses.forEach((pose, i) => {
          const o = i ? 9.5 : -9.5, at = axis === "x" ? [x + o, z, h] : [x, z + o, h];
          this.stool(at);
          if (pose) this.patronPlan.push({ at, table: [x, z], pose });
        });
        this.cylinder(1.5, 1.8, x + 1.5, FLOOR4 + h + 10.3, z - 2, "#f4efe4");
        this.box(3.4, 0.7, 2.6, x - 1, FLOOR4 + h + 9.75, z + 2.4, ["#b8473b", "#2f6f7e", "#d99a35"][Math.floor(rnd() * 3)]);
      }
      this.table([-24, 36], 14.4);
      this.table([40, 30], 14.4);
      for (const at of [[-35, 36], [-13, 36], [-24, 47], [29, 30], [51, 30], [40, 40.5]]) this.stool(at);
    }
    /** Lalu lintas lajur kiri: ke kanan di lajur jauh, ke kiri di lajur dekat. Kecepatan per lajur sama agar tak bertabrakan. */
    traffic() {
      const lanes = [
        [-1, [["sedan", -150, "#d9483b"], ["ojol", -100, "#25282c"], ["bus", -40, ""], ["mpv", 30, "#e8e8e4"], ["ojol", 75, "#b23a30"], ["taksi", 125, "#5aa9d6"]]],
        [1, [["ojol", -165, "#3f63b5"], ["angkot", -115, "#2f9a5c"], ["sedan", -55, "#e0a32e"], ["ojol", -10, "#25282c"], ["mpv", 40, "#3b4a66"], ["angkot", 105, "#d9483b"]]]
      ];
      for (const [dir, list] of lanes) for (const [kind, x, color] of list) {
        const v = vehicle(this.scene, kind, color);
        v.node.position.set(x, FLOOR4 - 0.6, dir > 0 ? 121 : 105);
        v.node.rotation.y = dir > 0 ? 0 : Math.PI;
        this.cars.push({ ...v, speed: dir * (dir > 0 ? 22 : 17) });
        if (kind === "ojol") this.mount(v.node, color);
      }
    }
    /** Warga kafe juga naik ojol: pengemudi (selalu) dan penumpang (tiap motor kedua). */
    mount(bike, color) {
      const n = this.riders.length, helmets = ["#1f9a4f", "#d9483b", "#3f63b5", "#e0a32e", "#f4efe4", "#8a4fa0"];
      const seat2 = (x, kind, pose, shirt, helmet, coat) => {
        const p = this.people.create(kind, { hat: "none", glasses: n % 3 === 1 ? "round" : "none", neck: "none", pack: false, shirt: true, color: shirt });
        p.root.parent = bike;
        p.root.position.set(x, 2, 0);
        p.root.scaling.setAll(0.5);
        p.root.rotation.y = p.heading = Math.PI / 2;
        p.pose = pose;
        p.sitting = true;
        this.riders.push({ p, wet: this.people.rider(p, helmet, coat) });
      };
      const green = n % 2 === 0;
      seat2(-0.5, (n + 1) % 5, "ride", green ? "#1f9a4f" : color, green ? "#1f9a4f" : helmets[n % 6], ["#ffd21f", "#22c3e0", "#ff6fa8", "#9be03a"][n % 4]);
      if (n === 0 || n === 3 || n === 5) seat2(-4.8, (n + 3) % 5, "pillion", helmets[(n + 2) % 6], helmets[(n + 4) % 6], ["#ff7a1f", "#b06cf0", "#22c3e0", "#ffd21f"][n % 4]);
    }
    // ── warga kafe ──
    populate() {
      let kind = 0;
      for (const l of [{ z: 72.5, dir: 1, speed: 8, n: 3 }, { z: 84, dir: -1, speed: 6.5, n: 2 }]) for (let i = 0; i < l.n; i++) {
        const o = randomOutfit(), p = this.people.create(kind++ % 5, o);
        p.root.position.set(-80 + i * (200 / l.n) + (l.dir < 0 ? 40 : 0), FLOOR4, l.z);
        p.pose = "walk";
        p.heading = p.root.rotation.y = l.dir * Math.PI / 2;
        this.walkers.push({ p, key: outfitKey(p.kind, o), dir: l.dir, speed: l.speed, z: l.z });
      }
      const kinds = [4, 0, 1, 3, 2, 1, 4];
      this.patronPlan.forEach(({ at, table, pose }, i) => {
        const p = this.people.create(kinds[i % kinds.length], randomOutfit());
        p.root.position.set(at[0], FLOOR4 + (at[2] || 0), at[1]);
        p.heading = p.root.rotation.y = face([at[0], at[1]], table);
        p.sitting = true;
        p.pose = pose;
        this.patrons.push(p);
      });
      this.blockGame = new BlockGame(this.scene, this.people, [-24, 36], [[-35, 36], [-13, 36], [-24, 47]]);
      this.boardGame = new BoardGame(this.scene, this.people, [40, 30], [[29, 30], [51, 30], [40, 40.5]]);
      this.patrons.push(...this.blockGame.players, ...this.boardGame.players);
      const c = this.cashier = this.people.create(2, { hat: "barista", glasses: "round", neck: "bow", pack: false, shirt: false, apron: true, color: "#d9483b" });
      c.root.position.set(CASHIER[0], FLOOR4, CASHIER[1]);
      c.heading = c.root.rotation.y = -Math.PI / 2;
      c.root.scaling.setAll(0.98);
    }
    spawn(seat2) {
      const p = this.people.create((this.visitCount * 2 + 1) % 5, randomOutfit());
      const startX = this.visitCount++ ? -110 : -45;
      p.root.position.set(startX, FLOOR4, 63);
      p.root.rotation.y = p.heading = Math.PI / 2;
      seat2.busy = true;
      const v = { p, path: [], state: "walk", next: () => {
      }, wait: 0, seat: seat2, since: 0 };
      this.go(v, [[DOOR.x, 63], [DOOR.x, 44], [DOOR.x, AISLE], [46, AISLE], COUNTER_SPOT], () => {
        v.state = "order";
        v.wait = 4;
        p.pose = "order";
        p.say = "☕";
        p.heading = face(COUNTER_SPOT, CASHIER);
      });
      this.visitors.push(v);
    }
    go(v, path, next) {
      v.path = path;
      v.next = next;
      v.state = "walk";
      v.p.pose = "walk";
      v.p.sitting = false;
      v.p.say = "";
    }
    toSeat(v) {
      const s = v.seat.at;
      this.go(v, [...v.seat.via, s], () => {
        v.state = "sit";
        v.since = 0;
        v.p.sitting = true;
        v.p.holding = false;
        v.p.pose = "drink";
        v.p.heading = face([s[0], s[1]], v.seat.table);
      });
    }
    leave(v) {
      v.seat.busy = false;
      this.go(v, [...v.seat.via.slice(1).reverse(), [DOOR.x, AISLE], [DOOR.x, 44], [DOOR.x, 63], [130, 63]], () => {
        v.state = "gone";
      });
    }
    visit(dt, level) {
      const moving = this.visitors.some((v) => v.state !== "sit");
      if (!moving && !level && (this.spawnIn -= dt) <= 0) {
        const free = this.seats.find((s) => !s.busy);
        if (free) this.spawn(free);
        else this.leave(this.visitors.reduce((a, b) => b.since > a.since ? b : a));
        this.spawnIn = 6;
      }
      for (const v of this.visitors) {
        const pos = v.p.root.position;
        if (v.state === "sit") v.since += dt;
        if (level) continue;
        if (v.state === "walk") {
          v.p.pose = "walk";
          const [tx, tz, th = 0] = v.path[0], dx = tx - pos.x, dz = tz - pos.z, dy = FLOOR4 + th - pos.y, d = Math.hypot(dx, dy, dz), step = 12 * dt, before = pos.z;
          if (d <= step) {
            pos.x = tx;
            pos.y = FLOOR4 + th;
            pos.z = tz;
            v.path.shift();
            if (!v.path.length) v.next();
          } else {
            pos.x += dx / d * step;
            pos.y += dy / d * step;
            pos.z += dz / d * step;
            v.p.heading = Math.atan2(dx, dz);
          }
          if (before > DOOR.z - 1 && pos.z <= DOOR.z - 1) {
            this.bellT = 0;
            this.onBell();
          }
        } else if (v.state === "order") {
          if ((v.wait -= dt) <= 0) {
            v.state = "brew";
            v.wait = 5;
            v.p.say = "";
            v.p.pose = "stand";
          }
        } else if (v.state === "brew") {
          if ((v.wait -= dt) <= 0) {
            v.state = "receive";
            v.wait = 1.4;
            v.p.say = "♥";
            v.p.holding = true;
          }
        } else if (v.state === "receive") {
          if ((v.wait -= dt) <= 0) this.toSeat(v);
        }
      }
      for (const v of this.visitors) if (v.state === "gone") v.p.dispose();
      this.visitors = this.visitors.filter((v) => v.state !== "gone");
    }
    /** Barista: terima pesanan → ke mesin espresso → racik (uap) → kembali & serahkan. */
    barista(dt, L) {
      const c = this.cashier, pos = c.root.position;
      const v = this.visitors.find((x) => x.state === "order" || x.state === "brew" || x.state === "receive");
      const atWork = !!v && v.state === "brew" && v.wait > 1.2;
      const goal = atWork ? MACHINE_Z : CASHIER[1], dz = goal - pos.z;
      const walking = !L && Math.abs(dz) > 0.2;
      if (walking) {
        pos.z += Math.sign(dz) * Math.min(Math.abs(dz), 9 * dt);
        c.heading = dz > 0 ? 0 : Math.PI;
      } else c.heading = -Math.PI / 2;
      const working = atWork && !walking && !L;
      c.pose = walking ? "walk" : working ? "brew" : v?.state === "order" ? "chat" : v?.state === "receive" ? "order" : "wipe";
      c.holding = v?.state === "receive";
      c.say = v?.state === "order" && v.wait < 2 ? "♪" : "";
      if (working && !this.brewing) this.onBrew();
      this.brewing = working;
      this.steamT += dt;
      for (const p of this.puffs) {
        const t = (p.metadata.t + this.steamT * 0.6) % 1;
        p.setEnabled(working);
        p.position.set(60.6 + Math.sin(t * 9 + p.metadata.t * 20) * 0.6, FLOOR4 + 12 + t * 7, MACHINE_Z + (p.metadata.t > 0.5 ? 2.2 : -2.2));
        p.scaling.setAll((0.4 + t) * (1 - t * t));
      }
    }
    /** tension: 0 santai, 1 tegang, 2 panik, 3 menara sudah roboh. */
    update(dt, tension = 0) {
      if (tension >= this.level || (this.hold -= dt) <= 0) {
        if (tension > this.level && tension < 3) this.onGasp(tension === 2);
        if (tension !== this.level || tension) this.hold = tension === 2 ? 1.8 : 0.9;
        this.level = tension;
      }
      const L = this.level;
      const look = (p) => Math.atan2(-p.root.position.x, -p.root.position.z);
      const up = (p) => p.update(dt, L, look(p));
      this.visit(dt, L);
      if (!L) {
        this.blockGame.update(dt);
        this.boardGame.update(dt);
      }
      for (const v of this.visitors) {
        up(v.p);
        v.p.setUmbrella(this.weather.raining && v.p.root.position.z >= 62.5, this.people, 0);
      }
      for (const p of this.patrons) up(p);
      for (const r of this.riders) {
        r.p.update(dt, 0, 0);
        r.wet(this.weather.raining);
      }
      this.barista(dt, L);
      up(this.cashier);
      for (const w of this.walkers) {
        const r = w.p.root;
        if (!L) r.position.x += w.dir * w.speed * dt;
        w.p.pose = L ? "stand" : "walk";
        up(w.p);
        w.p.setUmbrella(this.weather.raining, this.people, w.dir > 0 ? 0 : 4);
        if (r.position.x * w.dir > 135) {
          let o = randomOutfit();
          while (this.walkers.some((x2) => x2.key === outfitKey(w.p.kind, o))) o = randomOutfit();
          const kind2 = w.p.kind, x = r.position.x - 270 * w.dir;
          w.p.dispose();
          w.p = this.people.create(kind2, o);
          w.key = outfitKey(kind2, o);
          w.p.root.position.set(x, FLOOR4, w.z);
          w.p.heading = w.p.root.rotation.y = w.dir * Math.PI / 2;
          w.p.pose = "walk";
        }
      }
      this.weather.update(dt);
      const k = this.weather.amount, kind = this.weather.kind;
      this.onWeather(kind === "rain" ? k : 0, kind === "snow" || kind === "autumn" ? k : 0);
      const near = this.visitors.some((v) => v.state === "walk" && Math.abs(v.p.root.position.x - DOOR.x) < 3 && v.p.root.position.z > 40 && v.p.root.position.z < 64);
      this.door.rotation.y += ((near ? 1.62 : 0) - this.door.rotation.y) * (1 - Math.exp(-dt * 6));
      this.bellT += dt;
      this.bell.rotation.z = this.bellT < 2 ? Math.sin(this.bellT * 22) * 0.55 * (1 - this.bellT / 2) : 0;
      for (const c of this.cars) {
        for (const w of c.wheels) w.rotation.z -= Math.abs(c.speed) / c.radius * dt;
        c.node.position.x += c.speed * dt;
        if (Math.abs(c.node.position.x) > 190) c.node.position.x -= 380 * Math.sign(c.speed);
      }
    }
  };

  // src/environment.ts
  var Environment = class {
    constructor(scene, physics, camera) {
      this.scene = scene;
      this.physics = physics;
      this.camera = camera;
      const hemi = this.hemi = new BABYLON.HemisphericLight("h", new BABYLON.Vector3(0.1, 1, -0.2), scene);
      hemi.intensity = 0.74;
      hemi.diffuse = new BABYLON.Color3(1, 0.96, 0.9);
      hemi.groundColor = new BABYLON.Color3(0.45, 0.32, 0.22);
      this.sun = new BABYLON.DirectionalLight("s", new BABYLON.Vector3(0.6, -0.7, 0.3), scene);
      this.sun.position = new BABYLON.Vector3(-18, 24, -9);
      this.sun.intensity = 0.9;
      this.sun.diffuse = new BABYLON.Color3(1, 0.92, 0.8);
      const top = BABYLON.MeshBuilder.CreateCylinder("table", { diameter: 30, height: 1, tessellation: 64 }, scene);
      top.position.y = -0.5;
      top.isPickable = false;
      const m = new BABYLON.StandardMaterial("tm", scene);
      m.diffuseTexture = tableTexture(scene);
      m.diffuseColor = new BABYLON.Color3(1, 0.93, 0.84);
      m.emissiveColor = new BABYLON.Color3(0.09, 0.055, 0.025);
      m.specularColor = new BABYLON.Color3(0.12, 0.1, 0.08);
      m.specularPower = 48;
      top.material = m;
      top.receiveShadows = true;
      this.table = top;
      new BABYLON.PhysicsAggregate(top, BABYLON.PhysicsShapeType.CONVEX_HULL, { mass: 0, friction: PHYSICS.tableFriction, restitution: 0.02 }, scene);
      const floor = BABYLON.MeshBuilder.CreateBox("floor", { width: 120, height: 1, depth: 120 }, scene);
      floor.position.y = -15.6;
      floor.isPickable = false;
      floor.isVisible = false;
      physics.addStaticBox(floor);
      const flat = (name, color) => {
        const f = new BABYLON.StandardMaterial(name, scene);
        f.diffuseColor = BABYLON.Color3.FromHexString(color);
        f.emissiveColor = f.diffuseColor.scale(0.12);
        f.specularColor = BABYLON.Color3.Black();
        return f;
      };
      const rim = BABYLON.MeshBuilder.CreateTorus("rim", { diameter: 29.9, thickness: 0.75, tessellation: 72 }, scene);
      rim.position.y = -0.55;
      rim.material = flat("rimm", "#8a5a34");
      rim.isPickable = false;
      const dark = flat("pedm", "#3a2a20");
      for (const [name, d, h, y] of [["ped", 3.6, 13.6, -7.8], ["hub", 9, 0.8, -1.4], ["base", 16, 0.9, -14.55]]) {
        const c = BABYLON.MeshBuilder.CreateCylinder(name, { diameter: d, height: h, tessellation: 32 }, scene);
        c.position.y = y;
        c.material = dark;
        c.isPickable = false;
      }
      const contact = softShadow(scene, 9, 9);
      contact.position.y = 0.012;
      this.scenery = new Scenery(scene);
    }
    scene;
    physics;
    camera;
    scenery;
    sun;
    hemi;
    shadow;
    table;
    pipeline;
    ssao;
    /** Dipanggil saat kualitas berubah. */
    applyQuality(q, casters) {
      this.shadow?.dispose();
      this.shadow = null;
      this.pipeline?.dispose();
      this.pipeline = null;
      this.ssao?.dispose();
      this.ssao = null;
      const engine = this.scene.getEngine();
      engine.setHardwareScalingLevel(q === "low" ? 1.5 : 1 / Math.min(window.devicePixelRatio || 1, q === "high" ? 2 : 1.4));
      if (q !== "low") {
        const s = new BABYLON.ShadowGenerator(q === "high" ? 2048 : 1024, this.sun);
        s.usePercentageCloserFiltering = true;
        s.bias = 4e-3;
        s.normalBias = 0.02;
        s.setDarkness(0.3);
        casters.forEach((c) => s.addShadowCaster(c));
        this.shadow = s;
      }
      if (q === "high") {
        try {
          if (BABYLON.SSAO2RenderingPipeline.IsSupported) {
            this.ssao = new BABYLON.SSAO2RenderingPipeline("ao", this.scene, { ssaoRatio: 0.6, blurRatio: 1 }, [this.camera]);
            this.ssao.radius = 0.7;
            this.ssao.totalStrength = 0.9;
            this.ssao.samples = 12;
          }
          const p = new BABYLON.DefaultRenderingPipeline("p", false, this.scene, [this.camera]);
          p.fxaaEnabled = true;
          p.samples = 4;
          p.depthOfFieldEnabled = true;
          p.depthOfField.focalLength = 90;
          p.depthOfField.fStop = 8;
          p.imageProcessing.vignetteEnabled = true;
          p.imageProcessing.vignetteWeight = 1.8;
          this.pipeline = p;
        } catch (e) {
          console.warn("Efek kualitas tinggi tidak didukung", e);
        }
      }
    }
  };

  // src/camera.ts
  var CameraManager = class {
    constructor(scene, settings) {
      this.settings = settings;
      this.cam = new BABYLON.FreeCamera("pov", new BABYLON.Vector3(0, 8, -24), scene);
      this.cam.fov = 0.68;
      this.cam.minZ = 0.5;
      this.cam.maxZ = 420;
      this.cam.inputs.clear();
    }
    settings;
    cam;
    yaw = 0.5;
    pitch = 0.27;
    zoom = 1;
    focusY = 5.4;
    shake = 0;
    cur = { yaw: 0.5, pitch: 0.27, dist: 24, y: 5.4 };
    orbit(dx, dy) {
      const k = 6e-3 * this.settings().camSens;
      this.yaw += dx * k * 0.85;
      this.pitch = Math.max(-0.2, Math.min(0.62, this.pitch + dy * k * 0.6 * (this.settings().invertY ? -1 : 1)));
      this.drag = 0.15;
    }
    drag = 0;
    /** Kembali ke posisi duduk semula, lewat putaran terpendek. */
    recenter() {
      this.cur.yaw -= Math.round((this.cur.yaw - 0.5) / (Math.PI * 2)) * Math.PI * 2;
      this.yaw = 0.5;
      this.pitch = 0.27;
      this.zoom = 1;
    }
    addZoom(delta) {
      this.zoom = Math.max(0.6, Math.min(2.2, this.zoom * Math.exp(-delta * 12e-4 * this.settings().zoomSens)));
    }
    update(dt, topY, snap = false) {
      const h = Math.max(topY, 6) + 3.2;
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const fit = h / 2 / Math.tan(this.cam.fov / 2) * (aspect < 0.8 ? 1.36 : 1.27);
      this.drag -= dt;
      const k = snap ? 1 : 1 - Math.exp(-dt * (this.drag > 0 ? 18 : 6)), c = this.cur;
      c.yaw += (this.yaw - c.yaw) * k;
      c.pitch += (this.pitch - c.pitch) * k;
      c.dist += (Math.min(50, fit / (this.zoom * this.settings().zoom)) - c.dist) * k;
      c.y += (Math.max(topY, 6) * 0.47 - c.y) * k;
      const j = this.shake * 0.04;
      const under = Math.max(0, 0.27 - c.pitch);
      const orbit = c.pitch >= 0.27 ? c.pitch : 0.17 + 0.1 * Math.exp(-under / 0.1);
      const look = under < 0.1 ? under * under / 0.2 * 1.3 : (under - 0.05) * 1.3;
      const x = -Math.sin(c.yaw) * Math.cos(orbit) * c.dist, z = -Math.cos(c.yaw) * Math.cos(orbit) * c.dist, y = c.y + Math.sin(orbit) * c.dist;
      this.cam.position.set(x + (Math.random() - 0.5) * j, y, z);
      const flat = Math.cos(orbit) * c.dist, down = Math.atan2(y - c.y, flat) - look, reach = c.dist;
      this.cam.setTarget(new BABYLON.Vector3(x + Math.sin(c.yaw) * Math.cos(down) * reach, y - Math.sin(down) * reach, z + Math.cos(c.yaw) * Math.cos(down) * reach));
    }
  };

  // src/rules.ts
  var GameRules = class {
    constructor(bm) {
      this.bm = bm;
    }
    bm;
    highestComplete() {
      const L = this.bm.layers;
      for (let i = L.length - 1; i >= 0; i--) if (L[i].every((x) => x !== null)) return i;
      return 0;
    }
    isLegal(b) {
      return !b.loose && b.level < this.highestComplete();
    }
    whyIllegal(b) {
      return this.isLegal(b) ? "" : b.loose ? "Balok ini sudah tercecer dari menara." : "Lantai teratas yang lengkap (dan di atasnya) tidak boleh diambil.";
    }
    legal() {
      return this.bm.blocks.filter((b) => this.isLegal(b));
    }
    /** Target dadu yang legal (Number Challenge). */
    diceTargets(sum) {
      const nums = DICE_RULE.targets(sum);
      return this.legal().filter((b) => nums.includes(b.number));
    }
    /** Posisi kosong di puncak, dihitung dari posisi balok yang SEBENARNYA. */
    topSlots(activeId) {
      const L = this.bm.layers, H2 = BLOCK.H;
      let level = L.length - 1;
      while (level > 0 && L[level].every((x) => x === null)) level--;
      const partial = L[level].some((x) => x === null);
      if (!partial) level++;
      const along = level % 2 === 0;
      const below = (L[level - 1] || []).filter((x) => x !== null && x !== activeId).map((x) => this.bm.blocks[x]);
      const c = new BABYLON.Vector3(0, 0, 0);
      let y = 0;
      below.forEach((b) => {
        c.addInPlace(b.mesh.position);
        y = Math.max(y, b.mesh.position.y + H2 / 2);
      });
      if (below.length) c.scaleInPlace(1 / below.length);
      let yaw = along ? 0 : Math.PI / 2;
      const ref = below[0];
      if (ref) {
        const a = this.bm.axisOf(ref);
        const yb = Math.atan2(-a.z, a.x);
        let want = yb + Math.PI / 2;
        want = Math.atan2(Math.sin(want), Math.cos(want));
        while (want - yaw > Math.PI / 2) want -= Math.PI;
        while (yaw - want > Math.PI / 2) want += Math.PI;
        yaw = want;
      }
      const out = [];
      const existing = partial ? L[level].map((id, s) => ({ id, s })).filter((e) => e.id !== null) : [];
      for (let s = 0; s < 3; s++) {
        if (partial && L[level][s] !== null) continue;
        const side = new BABYLON.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
        let base = new BABYLON.Vector3(c.x, y + H2 / 2, c.z);
        if (existing.length) {
          const e = existing[0], m = this.bm.blocks[e.id].mesh.position;
          base = m.subtract(side.scale((e.s - 1) * (BLOCK.W + BLOCK.GAP)));
        }
        const pos = base.add(side.scale((s - 1) * (BLOCK.W + BLOCK.GAP)));
        out.push({ level, slot: s, pos, yaw, label: ["Sisi A", "Tengah", "Sisi B"][s] });
      }
      return out;
    }
    removeFromLayer(b) {
      if (this.bm.layers[b.level][b.slot] === b.id) this.bm.layers[b.level][b.slot] = null;
    }
    addToLayer(b, t) {
      while (this.bm.layers.length <= t.level) this.bm.layers.push([null, null, null]);
      this.bm.layers[t.level][t.slot] = b.id;
      b.level = t.level;
      b.slot = t.slot;
    }
    /** Menara dianggap roboh hanya kalau benar-benar ambruk: banyak balok jatuh jauh sekaligus.
     *  Geser, miring, atau satu-dua balok tersenggol masih aman. */
    collapsed(activeId) {
      let n = 0;
      for (const b of this.bm.blocks) {
        if (b.id === activeId || b.loose) continue;
        if (b.ref.y - b.mesh.position.y > RULES.collapseDrop) n++;
      }
      return n >= RULES.collapseCount;
    }
    /** Balok yang tercecer (keluar dari menara) dicoret dari lantainya; permainan lanjut tanpanya. */
    prune(activeId) {
      let n = 0;
      for (const b of this.bm.blocks) {
        if (b.id === activeId || b.loose) continue;
        const p = b.mesh.position;
        if (b.ref.y - p.y > RULES.collapseDrop || Math.hypot(p.x, p.z) > RULES.looseRadius) {
          this.lose(b);
          n++;
        }
      }
      return n;
    }
    lose(b) {
      this.removeFromLayer(b);
      b.loose = true;
    }
  };

  // src/turns.ts
  var TurnManager = class {
    players;
    index = 0;
    turnNo = 1;
    lastSuccess = -1;
    history = [];
    constructor(cfg) {
      this.players = cfg.map((c) => ({ ...c, turns: 0, blocksPlaced: 0, totalTime: 0, timeouts: 0 }));
    }
    get current() {
      return this.players[this.index];
    }
    complete(seconds) {
      const p = this.current;
      p.turns++;
      p.blocksPlaced++;
      p.totalTime += seconds;
      this.lastSuccess = this.index;
      this.history.push(this.index);
      this.index = (this.index + 1) % this.players.length;
      this.turnNo++;
    }
    /** Urutan hasil: pemain sukses terakhir juara, penjatuh menara terakhir. */
    ranking(loser) {
      const last = (i) => this.history.lastIndexOf(i);
      return this.players.map((_, i) => i).sort((a, b) => a === loser ? 1 : b === loser ? -1 : a === this.lastSuccess ? -1 : b === this.lastSuccess ? 1 : this.players[b].blocksPlaced - this.players[a].blocksPlaced || last(b) - last(a));
    }
  };

  // src/dice.ts
  var DiceManager = class {
    values = [];
    el = () => document.getElementById("dice");
    faces = { 1: "rotateY(0deg)", 2: "rotateY(-90deg)", 3: "rotateX(-90deg)", 4: "rotateX(90deg)", 5: "rotateY(90deg)", 6: "rotateY(180deg)" };
    spins = 0;
    mount() {
      const pips = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
      const face2 = (n) => `<div class="face f${n}">${Array.from({ length: 9 }, (_, i) => `<i class="${pips[n].includes(i) ? "on" : ""}"></i>`).join("")}</div>`;
      this.el().innerHTML = Array.from({ length: DICE_RULE.count }, () => `<div class="die"><div class="cube">${[1, 2, 3, 4, 5, 6].map(face2).join("")}</div></div>`).join("");
    }
    /** Tampilkan hasil lemparan dari host. */
    show(values) {
      this.spins++;
      this.values = values.slice();
      this.el().querySelectorAll(".cube").forEach((c, i) => {
        c.style.transform = `rotateX(${this.spins * 720}deg) rotateY(${this.spins * 720}deg) ${this.faces[this.values[i]]}`;
      });
    }
    roll() {
      this.spins++;
      this.values = Array.from({ length: DICE_RULE.count }, () => 1 + Math.floor(Math.random() * 6));
      this.el().querySelectorAll(".cube").forEach((c, i) => {
        c.style.transform = `rotateX(${this.spins * 720}deg) rotateY(${this.spins * 720}deg) ${this.faces[this.values[i]]}`;
      });
      return this.values.reduce((a, b) => a + b, 0);
    }
  };

  // src/preview.ts
  function* simulate(physics, boxes, steps = 108) {
    const hk = physics.hk, world = hk.HP_World_Create()[1], bodies = [], dt = 1 / 90;
    hk.HP_World_SetGravity(world, [0, PHYSICS.gravity, 0]);
    hk.HP_World_SetIdealStepTime(world, dt);
    const mat2 = [PHYSICS.friction, PHYSICS.friction, 0, hk.MaterialCombine.GEOMETRIC_MEAN, hk.MaterialCombine.MINIMUM];
    const shape = hk.HP_Shape_CreateBox([0, 0, 0], [0, 0, 0, 1], [BLOCK.L, BLOCK.H, BLOCK.W])[1];
    const ground = hk.HP_Shape_CreateBox([0, 0, 0], [0, 0, 0, 1], [40, 1, 40])[1];
    hk.HP_Shape_SetMaterial(shape, mat2);
    hk.HP_Shape_SetMaterial(ground, mat2);
    hk.HP_Shape_SetDensity(shape, BLOCK.MASS / (BLOCK.L * BLOCK.H * BLOCK.W));
    const mass = hk.HP_Shape_BuildMassProperties(shape)[1];
    const add = (s, p, q, dynamic) => {
      const b = hk.HP_Body_Create()[1];
      hk.HP_Body_SetShape(b, s);
      hk.HP_Body_SetMotionType(b, dynamic ? hk.MotionType.DYNAMIC : hk.MotionType.STATIC);
      if (dynamic) hk.HP_Body_SetMassProperties(b, mass);
      hk.HP_Body_SetQTransform(b, [p, q]);
      hk.HP_World_AddBody(world, b, false);
      bodies.push(b);
      return b;
    };
    let worst = 0;
    try {
      add(ground, [0, -0.5, 0], [0, 0, 0, 1], false);
      const list = boxes.map((x) => ({ body: add(shape, x.pos, x.rot, true), y: x.pos[1], x: x.pos[0], z: x.pos[2] }));
      for (let i = 1; i <= steps; i++) {
        hk.HP_World_Step(world, dt);
        if (i % 12 === 0) {
          for (const e of list) {
            const p = hk.HP_Body_GetQTransform(e.body)[1][0];
            worst = Math.max(worst, Math.abs(p[1] - e.y), Math.hypot(p[0] - e.x, p[2] - e.z));
          }
          if (worst > 0.5) break;
          yield;
        }
      }
    } finally {
      for (const b of bodies) {
        hk.HP_World_RemoveBody(world, b);
        hk.HP_Body_Release(b);
      }
      hk.HP_Shape_Release(shape);
      hk.HP_Shape_Release(ground);
      hk.HP_World_Release(world);
    }
    return worst;
  }

  // src/ai.ts
  var AIController = class {
    constructor(bm, rules, physics) {
      this.bm = bm;
      this.rules = rules;
      this.physics = physics;
    }
    bm;
    rules;
    physics;
    occupancy(level) {
      return this.bm.layers[level].map((x) => x !== null);
    }
    /** Apakah pola lantai masih bisa menopang setelah slot diambil. */
    supports(occ) {
      return occ[1] || occ[0] && occ[2];
    }
    /**
     * Margin pusat massa: untuk setiap lantai, seberapa jauh pusat massa semua
     * balok di atasnya dari tepi tumpuan (positif = di dalam tumpuan).
     */
    comMargin(removed, added) {
      const pts = this.bm.blocks.filter((b) => b.id !== removed && !b.loose).map((b) => ({ level: b.level, p: b.mesh.position }));
      if (added) pts.push({ level: added.level, p: added.pos });
      let worst = 9;
      const top = Math.max(...pts.map((q) => q.level));
      for (let lv = 0; lv < top; lv++) {
        const sup = this.bm.layers[lv].filter((x) => x !== null && x !== removed).map((x) => this.bm.blocks[x]);
        if (!sup.length) return -9;
        const above = pts.filter((q) => q.level > lv);
        let cx = 0, cz = 0;
        above.forEach((q) => {
          cx += q.p.x;
          cz += q.p.z;
        });
        cx /= above.length;
        cz /= above.length;
        const a = this.bm.axisOf(sup[0]), sx = -a.z, sz = a.x;
        const proj = sup.map((b) => b.mesh.position.x * sx + b.mesh.position.z * sz);
        const c = cx * sx + cz * sz;
        const m = Math.min(c - (Math.min(...proj) - BLOCK.W / 2), Math.max(...proj) + BLOCK.W / 2 - c);
        worst = Math.min(worst, m);
      }
      return worst;
    }
    /** Seberapa longgar balok terlihat (celah di atasnya). */
    heuristic(b, pool) {
      const after = this.occupancy(b.level);
      after[b.slot] = false;
      let score = 0, note = "";
      if (!this.supports(after)) {
        score -= 100;
        note = "menghilangkan tumpuan";
      } else if (after[0] && after[2]) {
        score += 12;
        note = "ambil tengah, dua sisi menopang";
      } else if (after[1] && (after[0] || after[2])) {
        score += 6;
        note = "sisi, tumpuan bergeser";
      } else {
        score += 1;
        note = "tersisa satu tengah";
      }
      const margin = this.comMargin(b.id);
      score += Math.max(-3, Math.min(1.5, margin)) * 6;
      score += b.level / 18 * 3 - (b.level === 0 ? 4 : 0);
      if (margin < 0.08) score -= 40;
      score += Math.random() * (pool > 0 ? 1.5 : 0);
      return { blockId: b.id, level: b.level, slot: b.slot, dir: Math.random() < 0.5 ? 1 : -1, score, note };
    }
    boxes(remove, add) {
      const out = [];
      for (const b of this.bm.blocks) {
        if (b.id === remove || b.mesh.position.y < 0) continue;
        const p = b.mesh.position, q = b.mesh.rotationQuaternion;
        const y = b.level * BLOCK.H + BLOCK.H / 2 + 5e-4 * b.level;
        out.push({ pos: [p.x, y, p.z], rot: [q.x, q.y, q.z, q.w] });
      }
      if (add) {
        const q = BABYLON.Quaternion.RotationYawPitchRoll(add.yaw, 0, 0);
        out.push({ pos: [add.pos.x, add.level * BLOCK.H + BLOCK.H / 2 + 5e-4 * add.level + 3e-3, add.pos.z], rot: [q.x, q.y, q.z, q.w] });
      }
      return out;
    }
    /** Slot puncak paling seimbang (Normal & Hard); Easy acak. */
    chooseSlot(diff, activeId) {
      const slots = this.rules.topSlots(activeId);
      if (diff === "easy") return slots[Math.floor(Math.random() * slots.length)];
      const centre = slots.find((s) => s.slot === 1);
      if (centre && diff === "normal") return centre;
      return slots.map((s) => ({ s, m: this.comMargin(activeId, s) + (s.slot === 1 ? 0.05 : 0) })).sort((a, b) => b.m - a.m)[0].s;
    }
    /** Jumlah langkah aman yang tersisa bagi lawan (look-ahead struktural). */
    safeMovesAfter(removed) {
      let n = 0;
      const top = this.rules.highestComplete();
      for (let lv = 0; lv < top; lv++) {
        const occ = this.occupancy(lv);
        if (removed.level === lv) occ[removed.slot] = false;
        for (let s = 0; s < 3; s++) if (occ[s]) {
          const o = occ.slice();
          o[s] = false;
          if (this.supports(o)) n++;
        }
      }
      return n;
    }
    /** Menghasilkan daftar kandidat terurut (terbaik dulu). */
    *decide(diff, pool) {
      const all = pool.map((b) => this.heuristic(b, pool.length));
      if (diff === "easy") {
        const sensible = all.filter((c) => c.score > -30);
        const src = Math.random() < BOT.easy.blunder || !sensible.length ? all : sensible;
        return src.map((c) => ({ ...c, score: Math.random(), note: "pilihan santai" })).sort((a, b) => b.score - a.score);
      }
      all.sort((a, b) => b.score - a.score);
      yield;
      if (diff === "normal") {
        if (Math.random() < BOT.normal.blunder && all.length > 3) {
          const i = 1 + Math.floor(Math.random() * 3);
          [all[0], all[i]] = [all[i], all[0]];
        }
        return all;
      }
      const tested = [];
      let clean = 0;
      for (const c of all.slice(0, 14)) {
        if (c.score < -50 && tested.length) break;
        const b = this.bm.blocks[c.blockId];
        const slot = this.rules.topSlots(b.id);
        const best = slot.map((s) => ({ s, m: this.comMargin(b.id, s) })).sort((a, z) => z.m - a.m)[0];
        const moved = yield* simulate(this.physics, this.boxes(b.id, best.s));
        let score = c.score - moved * 40;
        if (moved > 0.4) score -= 200;
        else clean++;
        score -= this.safeMovesAfter(b) * 0.15;
        tested.push({ ...c, score, note: `${c.note}; pratinjau geser ${moved.toFixed(2)}` });
        yield;
        if (clean >= 6) break;
      }
      return tested.sort((a, b) => b.score - a.score).concat(all.filter((c) => !tested.some((t) => t.blockId === c.blockId)));
    }
  };

  // src/executor.ts
  var clamp = (v, m) => Math.max(-m, Math.min(m, v));
  var BlockController = class {
    // sisa langkah balok meluncur setelah disentil
    constructor(physics, bm) {
      this.physics = physics;
      this.bm = bm;
    }
    physics;
    bm;
    block = null;
    mode = "none";
    home;
    axis;
    side;
    homeYaw = 0;
    target = 0;
    maxSpeed = 3;
    goal;
    goalYaw = 0;
    speed = 0;
    // untuk suara gesekan
    flicking = 0;
    yawOf(b) {
      const a = this.bm.axisOf(b);
      return Math.atan2(-a.z, a.x);
    }
    /** Pegang balok yang masih di menara. */
    grab(b) {
      if (this.block !== b) {
        this.release();
        this.block = b;
        this.home = b.mesh.position.clone();
        this.axis = this.bm.axisOf(b);
        this.side = new BABYLON.Vector3(-this.axis.z, 0, this.axis.x);
        this.homeYaw = this.yawOf(b);
      }
      this.physics.setFriction(b.body, PHYSICS.pulledFriction);
      this.flicking = 0;
      this.mode = "axis";
      this.target = this.disp();
    }
    /**
     * Sentil: satu pukulan yang menembus gesekan sampai balok lepas, lalu momentumnya
     * dibiarkan bekerja. Gesekannya dibuat sangat kecil dan kontaknya singkat,
     * jadi balok lain nyaris tidak terbawa (kelembaman).
     */
    flickDir = 1;
    flickSpeed = 0;
    flickExit = 0;
    flick(b, dir, speed, exit) {
      if (this.block !== b) {
        this.grab(b);
      }
      this.mode = "none";
      this.speed = 0;
      this.flicking = 1;
      this.flickDir = dir;
      this.flickSpeed = speed;
      this.flickExit = exit;
      this.physics.setFriction(b.body, FLICK.friction);
    }
    driveFlick(b) {
      const v = new BABYLON.Vector3();
      b.body.getLinearVelocityToRef(v);
      const along = this.disp() * this.flickDir, out = along >= RULES.freeDistance + 0.1;
      if (out || ++this.flicking > 120) {
        if (out) b.body.setLinearVelocity(this.axis.scale(this.flickDir * this.flickExit).add(new BABYLON.Vector3(0, 0.8, 0)));
        this.flicking = 0;
        this.physics.setFriction(b.body, PHYSICS.friction);
        return;
      }
      const drive = this.axis.scale(this.flickDir * this.flickSpeed);
      drive.y = Math.max(-0.5, Math.min(0.5, (this.home.y - b.mesh.position.y) * 10));
      b.body.setLinearVelocity(drive);
      b.body.setAngularVelocity(new BABYLON.Vector3(0, this.yawError(this.homeYaw) * 8, 0));
    }
    /** Pegang balok yang sudah bebas dan bawa ke titik tujuan. */
    carry(goal, yaw, speed) {
      if (!this.block) return;
      this.mode = "free";
      this.goal = goal.clone();
      this.goalYaw = yaw;
      this.maxSpeed = speed;
    }
    disp() {
      return this.block ? BABYLON.Vector3.Dot(this.block.mesh.position.subtract(this.home), this.axis) : 0;
    }
    release() {
      if (this.block) this.physics.setFriction(this.block.body, PHYSICS.friction);
      this.mode = "none";
      this.speed = 0;
      this.flicking = 0;
    }
    clear() {
      this.release();
      this.block = null;
    }
    yawError(to) {
      let e = to - this.yawOf(this.block);
      e = Math.atan2(Math.sin(e), Math.cos(e));
      if (e > Math.PI / 2) e -= Math.PI;
      if (e < -Math.PI / 2) e += Math.PI;
      return e;
    }
    arrived() {
      return !!this.block && BABYLON.Vector3.Distance(this.block.mesh.position, this.goal) < 0.07 && Math.abs(this.yawError(this.goalYaw)) < 0.05;
    }
    /** Dipanggil setiap langkah fisika, sebelum engine melangkah. */
    update() {
      const b = this.block;
      if (b && this.flicking) {
        this.driveFlick(b);
        return;
      }
      if (!b || this.mode === "none") return;
      const p = b.mesh.position, v = new BABYLON.Vector3(), w = new BABYLON.Vector3();
      b.body.getLinearVelocityToRef(v);
      b.body.getAngularVelocityToRef(w);
      if (this.mode === "axis") {
        const rel = p.subtract(this.home), along = BABYLON.Vector3.Dot(rel, this.axis);
        const va = clamp((this.target - along) * 10, this.maxSpeed);
        const vs = clamp(-BABYLON.Vector3.Dot(rel, this.side) * 6, 0.6);
        const out = this.axis.scale(va).add(this.side.scale(vs));
        const held = Math.abs(along) > RULES.commitDistance;
        out.y = held ? clamp((this.home.y - p.y) * 8, 1.5) : Math.min(v.y, 0.2);
        b.body.setLinearVelocity(out);
        b.body.setAngularVelocity(new BABYLON.Vector3(held ? 0 : w.x * 0.5, this.yawError(this.homeYaw) * 5, held ? 0 : w.z * 0.5));
        this.speed = Math.abs(va);
      } else {
        const d = this.goal.subtract(p), len = d.length();
        const out = len > 1e-4 ? d.scale(Math.min(this.maxSpeed, len * 7) / len) : d;
        b.body.setLinearVelocity(out);
        const q = BABYLON.Quaternion.RotationYawPitchRoll(this.yawOf(b) + this.yawError(this.goalYaw), 0, 0);
        const e = q.multiply(BABYLON.Quaternion.Inverse(b.mesh.rotationQuaternion));
        const s = e.w < 0 ? -12 : 12;
        b.body.setAngularVelocity(new BABYLON.Vector3(clamp(e.x * s, 5), clamp(e.y * s, 5), clamp(e.z * s, 5)));
        this.speed = 0;
      }
    }
  };

  // src/audio.ts
  var TRACKS = [
    { title: "Morning Coffee", file: "music/kopi-pagi.mp3" },
    { title: "Ocean Breeze", file: "music/angin-laut.mp3" },
    { title: "Tokyo Sunset", file: "music/senja.mp3" }
  ];
  var AudioManager = class {
    constructor(settings) {
      this.settings = settings;
    }
    settings;
    ctx = null;
    master;
    sfx;
    noise;
    scrape;
    scrapeF;
    lastKnock = 0;
    /** Harus dipanggil dari gestur pengguna. */
    unlock() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {
        });
        return;
      }
      try {
        const c = this.ctx = new AudioContext();
        this.master = c.createGain();
        this.master.connect(c.destination);
        this.sfx = c.createGain();
        this.sfx.connect(this.master);
        this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
        const d = this.noise.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const src = c.createBufferSource();
        src.buffer = this.noise;
        src.loop = true;
        this.scrapeF = c.createBiquadFilter();
        this.scrapeF.type = "bandpass";
        this.scrapeF.frequency.value = 900;
        this.scrapeF.Q.value = 1.4;
        this.scrape = c.createGain();
        this.scrape.gain.value = 0;
        src.connect(this.scrapeF).connect(this.scrape).connect(this.sfx);
        src.start();
        this.player = new Audio();
        this.player.addEventListener("ended", () => this.playTrack(this.track + 1));
        document.addEventListener("visibilitychange", () => this.apply());
        this.apply();
        this.playTrack(0);
      } catch {
        this.ctx = null;
      }
    }
    apply() {
      if (!this.ctx) return;
      const s = this.settings();
      this.master.gain.value = s.muted ? 0 : s.master;
      this.sfx.gain.value = s.sfx;
      const p = this.player;
      if (!p || !p.src) return;
      p.volume = Math.min(1, s.master * s.music);
      if (s.muted || s.music <= 0 || s.master <= 0 || document.hidden) p.pause();
      else if (p.paused) p.play().catch(() => {
      });
    }
    tone(f, dur, vol, type = "sine", at = 0, out = this.sfx, slide = 1) {
      const c = this.ctx;
      const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (slide !== 1) o.frequency.exponentialRampToValueAtTime(f * slide, t + dur);
      g.gain.setValueAtTime(1e-4, t);
      g.gain.exponentialRampToValueAtTime(Math.max(1e-3, vol), t + 8e-3);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + dur + 0.02);
    }
    burst(f, q, dur, vol, at = 0) {
      const c = this.ctx;
      const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at;
      s.buffer = this.noise;
      b.type = "bandpass";
      b.frequency.value = f;
      b.Q.value = q;
      g.gain.setValueAtTime(Math.max(1e-3, vol), t);
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
      s.connect(b).connect(g).connect(this.sfx);
      s.start(t, Math.random());
      s.stop(t + dur + 0.02);
    }
    /** Ketukan kayu; volume & nada mengikuti intensitas benturan. */
    knock(intensity) {
      if (!this.ctx || this.ctx.currentTime - this.lastKnock < 0.025) return;
      this.lastKnock = this.ctx.currentTime;
      const f = 380 + Math.random() * 280 + intensity * 120;
      this.tone(f, 0.09, 0.1 + intensity * 0.5, "triangle", 0, this.sfx, 0.7);
      this.burst(f * 4, 3, 0.04, 0.08 + intensity * 0.45);
    }
    place() {
      if (this.ctx) {
        this.knock(0.45);
        this.tone(190, 0.12, 0.18, "sine", 0.03);
      }
    }
    friction(speed) {
      if (!this.ctx) return;
      const v = Math.min(1, speed / 4);
      this.scrape.gain.setTargetAtTime(v * 0.28, this.ctx.currentTime, 0.04);
      this.scrapeF.frequency.setTargetAtTime(600 + v * 900, this.ctx.currentTime, 0.05);
    }
    creak(level) {
      if (this.ctx) {
        this.tone(110 + Math.random() * 70, 0.16, 0.05 + level * 0.12, "sawtooth", 0, this.sfx, 1.4);
        this.burst(500, 8, 0.08, level * 0.2);
      }
    }
    dice() {
      if (this.ctx) for (let i = 0; i < 14; i++) this.burst(1800 + Math.random() * 1800, 5, 0.035, 0.35, i * 0.065 + Math.random() * 0.03);
    }
    collapse() {
      if (this.ctx) {
        this.burst(180, 0.7, 1.5, 0.6);
        for (let i = 0; i < 18; i++) {
          this.burst(700 + Math.random() * 2200, 4, 0.07, 0.4 * Math.random(), 0.05 + Math.random() * 1.2);
        }
      }
    }
    /** Bel pintu "ting-ting". */
    bell() {
      if (this.ctx) [0, 0.22].forEach((at, i) => {
        const f = i ? 1568 : 1976;
        this.tone(f, 0.9, 0.2, "sine", at);
        this.tone(f * 2.76, 0.35, 0.05, "sine", at);
      });
    }
    /** Seruan kaget warga kafe (disintesis). */
    gasp(panic) {
      if (!this.ctx) return;
      for (let i = 0; i < (panic ? 4 : 2); i++) this.tone((panic ? 430 : 300) + Math.random() * 220, panic ? 0.45 : 0.3, panic ? 0.09 : 0.05, "triangle", Math.random() * 0.18, this.sfx, panic ? 1.55 : 1.2);
    }
    /** Desis mesin espresso. */
    brew() {
      if (this.ctx) {
        for (let i = 0; i < 9; i++) this.burst(4200 + Math.random() * 1500, 0.8, 0.4, 0.05, i * 0.22);
        this.tone(95, 1.4, 0.05, "sawtooth");
      }
    }
    amb = null;
    /** Suara latar cuaca, teredam karena terdengar dari dalam kafe. */
    ambient(rain, wind) {
      const c = this.ctx;
      if (!c) return;
      if (!this.amb) {
        const layer = (type, f) => {
          const src = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain();
          src.buffer = this.noise;
          src.loop = true;
          b.type = type;
          b.frequency.value = f;
          g.gain.value = 0;
          src.connect(b).connect(g).connect(this.sfx);
          src.start(0, Math.random());
          return g;
        };
        this.amb = { rain: layer("lowpass", 1500), wind: layer("bandpass", 320) };
      }
      this.amb.rain.gain.setTargetAtTime(rain * 0.11, c.currentTime, 0.4);
      this.amb.wind.gain.setTargetAtTime(wind * 0.035, c.currentTime, 0.6);
    }
    turn(mine) {
      if (this.ctx) {
        this.tone(mine ? 660 : 440, 0.14, 0.14);
        this.tone(mine ? 990 : 550, 0.2, 0.12, "sine", 0.1);
      }
    }
    think() {
      if (this.ctx) this.tone(720 + Math.random() * 200, 0.05, 0.04, "sine");
    }
    result(win) {
      if (this.ctx) (win ? [523, 659, 784, 1047] : [392, 330, 294, 196]).forEach((f, i) => this.tone(f, 0.42, 0.22, "triangle", 0.5 + i * 0.17));
    }
    // ── musik: berkas CC0 milik halaman ini, diputar bergiliran ──
    player = null;
    urls = [];
    track = 0;
    async playTrack(i) {
      this.track = (i + TRACKS.length) % TRACKS.length;
      const want = this.track, p = this.player;
      try {
        this.urls[want] ??= URL.createObjectURL(await (await fetch(TRACKS[want].file)).blob());
        if (want !== this.track) return;
        p.src = this.urls[want];
        this.apply();
      } catch (e) {
        console.warn("Musik tidak bisa dimuat", e);
      }
    }
    tap(power) {
      if (this.ctx) {
        this.tone(1300 + power * 500, 0.05, 0.12 + power * 0.3, "square", 0, this.sfx, 0.4);
        this.burst(2600, 2, 0.03, 0.2 + power * 0.4);
        this.knock(power);
      }
    }
  };

  // src/settings.ts
  var DEFAULTS = { master: 0.8, sfx: 0.9, music: 0.4, muted: false, camSens: 1, zoomSens: 1, zoom: 1, invertY: false, hudFull: false, tips: true, camButtons: false, interaction: "drag", quality: "medium", weather: "auto" };
  function loadSettings() {
    try {
      return { ...DEFAULTS, ...JSON.parse(localStorage.getItem("wt-settings") || "{}") };
    } catch {
      return { ...DEFAULTS };
    }
  }
  function save(key, v) {
    try {
      localStorage.setItem(key, JSON.stringify(v));
    } catch {
    }
  }

  // src/game.ts
  function* wait(seconds) {
    for (let i = 0; i < seconds / PHYSICS.step; i++) yield;
  }
  var Game = class {
    engine;
    scene;
    settings = loadSettings();
    physics;
    bm;
    env;
    camera;
    rules;
    turns;
    ai;
    ctl;
    audio = new AudioManager(() => this.settings);
    dice = new DiceManager();
    config = null;
    phase = "idle";
    paused = false;
    inMenu = true;
    manual = false;
    script = null;
    message = "";
    thinking = false;
    timeLeft = 0;
    turnClock = 0;
    touched = false;
    committed = false;
    targets = [];
    diceSum = 0;
    ghosts = [];
    slots = [];
    result = null;
    duration = 0;
    highest = 18;
    removedCount = 0;
    onChange = () => {
    };
    menuT = 0;
    acc = 0;
    tickNo = 0;
    settleInfo = null;
    async init(canvas2) {
      this.engine = new BABYLON.Engine(canvas2, true, { preserveDrawingBuffer: false, stencil: true });
      this.scene = new BABYLON.Scene(this.engine);
      this.scene.skipPointerMovePicking = true;
      this.physics = new PhysicsManager(this.scene);
      await this.physics.init();
      this.camera = new CameraManager(this.scene, () => this.settings);
      this.env = new Environment(this.scene, this.physics, this.camera.cam);
      this.bm = new BlockManager(this.scene, this.physics);
      this.rules = new GameRules(this.bm);
      this.ai = new AIController(this.bm, this.rules, this.physics);
      this.ctl = new BlockController(this.physics, this.bm);
      this.physics.onImpact = (v) => {
        if (!this.inMenu) this.audio.knock(v);
      };
      this.env.scenery.onBell = () => this.audio.bell();
      this.env.scenery.weather.lights = { hemi: this.env.hemi, sun: this.env.sun };
      this.env.scenery.weather.set(this.settings.weather);
      this.env.scenery.onWeather = (rain, wind) => this.audio.ambient(rain, wind);
      this.env.scenery.onBrew = () => this.audio.brew();
      this.env.scenery.onGasp = (panic) => this.audio.gasp(panic);
      this.showcase();
      this.applyQuality();
      this.camera.update(0, this.bm.topY(), true);
      window.addEventListener("resize", () => this.engine.resize());
      this.engine.runRenderLoop(() => {
        const dt = Math.min(0.1, this.engine.getDeltaTime() / 1e3);
        this.frame(dt);
        this.scene.render();
      });
    }
    applyQuality() {
      this.env.applyQuality(this.settings.quality, this.bm.blocks.map((b) => b.mesh));
      this.engine.resize();
    }
    /** Menara diam sebagai latar menu. */
    showcase() {
      this.reset();
      this.bm.build("classic", false);
      this.env?.shadow && this.bm.blocks.forEach((b) => this.env.shadow.addShadowCaster(b.mesh));
      this.inMenu = true;
      this.phase = "idle";
    }
    reset() {
      this.ctl.clear();
      this.hideGhosts();
      this.script = null;
      this.result = null;
      this.paused = false;
      this.thinking = false;
      this.message = "";
      this.targets = [];
      this.acc = 0;
      this.duration = 0;
      this.removedCount = 0;
      this.camera.shake = 0;
      this.audio.friction(0);
    }
    start(config) {
      this.env.scenery.weather.shuffle();
      this.reset();
      this.config = JSON.parse(JSON.stringify(config));
      this.inMenu = false;
      this.phase = "settle";
      this.bm.build(config.mode);
      this.env.shadow && this.bm.blocks.forEach((b) => this.env.shadow.addShadowCaster(b.mesh));
      this.turns = new TurnManager(config.players);
      this.camera.yaw = 0.5;
      this.camera.pitch = 0.27;
      this.camera.zoom = 1;
      const self = this;
      this.script = (function* () {
        self.message = "Menyusun menara…";
        yield* wait(1.2);
        self.bm.snapshotRefs();
        self.beginTurn();
      })();
      this.onChange();
    }
    // ───── alur giliran ─────
    get humanTurn() {
      return !this.inMenu && !!this.turns && !this.turns.current.isBot && ["dice", "pick", "pull", "place"].includes(this.phase) && !this.script;
    }
    beginTurn() {
      this.ctl.clear();
      this.hideGhosts();
      this.touched = false;
      this.committed = false;
      this.targets = [];
      this.turnClock = 0;
      this.timeLeft = this.config.turnTimer;
      this.script = null;
      const p = this.turns.current;
      this.phase = this.config.mode === "number" ? "dice" : "pick";
      this.message = p.isBot ? `Giliran ${p.name}` : this.phase === "dice" ? "Lempar dadunya" : "Pilih satu balok";
      this.audio.turn(this.online ? this.turns.index === this.localSeat : !p.isBot);
      if (p.isBot) this.script = this.botTurn(p.difficulty);
      this.onChange();
    }
    /** DiceManager + aturan target. */
    *rollDice() {
      for (; ; ) {
        this.diceSum = this.dice.roll();
        this.audio.dice();
        this.targets = [];
        this.message = `${this.turns.current.name} melempar dadu…`;
        this.onChange();
        yield* wait(1.4);
        const t = this.rules.diceTargets(this.diceSum);
        if (t.length) {
          this.targets = t.map((b) => b.id);
          this.phase = "pick";
          this.message = `Total ${this.diceSum} → ambil nomor ${t.map((b) => b.number).sort((a, b) => a - b).join(" / ")}`;
          this.onChange();
          return;
        }
        this.message = `Total ${this.diceSum}: tidak ada target yang boleh diambil, lempar ulang`;
        this.onChange();
        yield* wait(0.9);
        if (!this.turns.current.isBot) {
          this.message = "Target kosong — lempar lagi";
          this.onChange();
          return;
        }
      }
    }
    humanRoll() {
      if (this.guest) {
        this.net.send({ k: "roll" });
        return;
      }
      if (this.humanTurn && this.phase === "dice") {
        const self = this;
        this.script = (function* () {
          yield* self.rollDice();
          self.script = null;
          self.onChange();
        })();
      }
    }
    /** Boleh tidaknya balok dipilih sekarang. Aturan sama untuk manusia & bot. */
    canPick(b) {
      if (this.phase !== "pick" && this.phase !== "pull") return "Belum waktunya mengambil balok";
      if (this.committed && this.ctl.block !== b) return "Balok sebelumnya sudah ditarik — selesaikan dulu";
      if (!this.rules.isLegal(b) && this.ctl.block !== b) return this.rules.whyIllegal(b);
      if (this.config.mode === "number" && !this.targets.includes(b.id)) return `Bukan target dadu (${this.targets.map((i) => this.bm.blocks[i].number).join(" / ")})`;
      return "";
    }
    grab(b, speed = HUMAN_PULL_SPEED) {
      if (this.guest) {
        this.holding = true;
        this.net.send({ k: "grab", id: b.id });
        this.ctl.grab(b);
        this.ctl.maxSpeed = speed;
        this.phase = "pull";
        this.onChange();
        return;
      }
      if (this.ctl.block !== b) this.markOthers(b.id);
      this.ctl.grab(b);
      this.ctl.maxSpeed = speed;
      this.touched = true;
      this.phase = "pull";
      this.onChange();
    }
    /** Sentil balok (aturan sama untuk manusia & bot). power 0..1 */
    flick(b, dir, power) {
      if (this.canPick(b) || this.ctl.flicking) return false;
      if (this.guest) {
        this.holding = false;
        this.net.send({ k: "flick", id: b.id, dir, pw: power });
        return true;
      }
      if (this.ctl.block !== b) {
        this.ctl.clear();
        this.markOthers(b.id);
      }
      const k = Math.max(0, Math.min(1, power));
      this.ctl.flick(b, dir, FLICK.min + (FLICK.max - FLICK.min) * k, FLICK.exitMin + (FLICK.exitMax - FLICK.exitMin) * k);
      this.touched = true;
      this.phase = "pull";
      this.audio.tap(power);
      this.onChange();
      return true;
    }
    /** Lepas tangan: fisika mengambil alih. */
    letGo() {
      if (this.guest) {
        this.holding = false;
        this.ctl.mode = "none";
        this.net.send({ k: "letgo" });
        return;
      }
      const d = Math.abs(this.ctl.disp()), mode = this.ctl.mode;
      this.ctl.release();
      this.audio.friction(0);
      if (this.phase === "pull") {
        if (d >= RULES.freeDistance) this.toPlace();
        else if (d < 0.15 && !this.committed) {
          this.ctl.clear();
          this.phase = "pick";
        }
      }
      if (mode !== "none") this.onChange();
    }
    toPlace() {
      const b = this.ctl.block;
      this.committed = true;
      this.phase = "place";
      this.removedCount++;
      this.rules.removeFromLayer(b);
      this.message = this.turns.current.isBot ? `${this.turns.current.name} meletakkan balok…` : "Balok bebas! Pilih posisi di puncak";
      this.showGhosts();
      this.onChange();
    }
    showGhosts() {
      this.hideGhosts();
      this.slots = this.rules.topSlots(this.ctl.block.id);
      if (this.turns.current.isBot || this.online && this.turns.index !== this.localSeat) return;
      this.drawGhosts();
    }
    drawGhosts() {
      this.hideGhosts();
      const mat2 = new BABYLON.StandardMaterial("ghost", this.scene);
      mat2.emissiveColor = new BABYLON.Color3(1, 0.78, 0.3);
      mat2.alpha = 0.32;
      mat2.disableLighting = true;
      this.slots.forEach((s, i) => {
        const g = BABYLON.MeshBuilder.CreateBox("ghost", { width: BLOCK.L, height: BLOCK.H, depth: BLOCK.W * 0.92 }, this.scene);
        g.position.copyFrom(s.pos);
        g.rotation.y = s.yaw;
        g.material = mat2;
        g.metadata = { ghost: i };
        g.enableEdgesRendering();
        g.edgesWidth = 4;
        g.edgesColor = new BABYLON.Color4(1, 0.85, 0.45, 1);
        this.ghosts.push(g);
      });
    }
    hideGhosts() {
      this.ghosts.forEach((g) => {
        g.material?.dispose();
        g.dispose();
      });
      this.ghosts = [];
    }
    /** Manusia memilih slot puncak. */
    placeAt(i) {
      if (this.guest) {
        if (this.myTurn && this.phase === "place") {
          this.holding = false;
          this.net.send({ k: "place", i });
        }
        return;
      }
      if (!this.humanTurn || this.phase !== "place" || !this.slots[i]) return;
      this.script = this.carryAndPlace(this.slots[i], 6.5);
    }
    *moveTo(pos, yaw, speed) {
      this.ctl.carry(pos, yaw, speed);
      for (let i = 0; i < 480 && !this.ctl.arrived(); i++) yield;
    }
    /** BotActionExecutor / pembawa balok: keluar → naik → geser → turun → lepas. */
    *carryAndPlace(slot, speed) {
      const b = this.ctl.block;
      this.phase = "moving";
      this.hideGhosts();
      this.onChange();
      if (this.ctl.mode !== "free" || this.ctl.flicking) {
        this.ctl.release();
        const v = new BABYLON.Vector3();
        for (let i = 0, calm = 0; i < 360 && calm < 20; i++) {
          yield;
          b.body.getLinearVelocityToRef(v);
          calm = v.length() < 0.35 ? calm + 1 : 0;
        }
      }
      const p = b.mesh.position, top = Math.max(this.topWithout(b.id), slot.pos.y);
      const hover = top + 1.5;
      const yawNow = Math.atan2(-this.bm.axisOf(b).z, this.bm.axisOf(b).x);
      const h = this.ctl.home, ax = this.ctl.axis, along = this.ctl.disp();
      if (h && p.y < top && Math.abs(along) > 1.2 && Math.abs(p.y - h.y) < 0.6 && Math.hypot(p.x, p.z) < 4.6) {
        const sg = Math.sign(along);
        let ext = 1.5;
        for (const o of this.bm.blocks) {
          if (o === b || o.mesh.position.y < h.y - 0.1) continue;
          const d = BABYLON.Vector3.Dot(o.mesh.position.subtract(h), ax) * sg;
          const half = Math.abs(BABYLON.Vector3.Dot(this.bm.axisOf(o), ax)) > 0.5 ? BLOCK.L / 2 : BLOCK.W / 2;
          ext = Math.max(ext, d + half);
        }
        const out = sg * Math.max(Math.abs(along), 3.4, ext + BLOCK.L / 2 + 0.35);
        yield* this.moveTo(p.add(ax.scale(out - along)), yawNow, speed * 0.55);
      } else if (p.y < top) {
        const r = Math.hypot(p.x, p.z);
        if (r < 3.8) {
          const k = 4 / Math.max(r, 0.01);
          yield* this.moveTo(new BABYLON.Vector3(r < 0.2 ? 0 : p.x * k, p.y + 0.1, r < 0.2 ? -4 : p.z * k), yawNow, speed * 0.55);
        }
      }
      if (p.y < hover - 0.3) yield* this.moveTo(new BABYLON.Vector3(p.x, hover, p.z), yawNow, speed);
      slot = this.rules.topSlots(b.id).find((s) => s.level === slot.level && s.slot === slot.slot) ?? slot;
      yield* this.moveTo(new BABYLON.Vector3(slot.pos.x, hover, slot.pos.z), slot.yaw, speed);
      yield* this.moveTo(new BABYLON.Vector3(slot.pos.x, slot.pos.y + 0.35, slot.pos.z), slot.yaw, speed * 0.5);
      yield* this.moveTo(new BABYLON.Vector3(slot.pos.x, slot.pos.y + 0.025, slot.pos.z), slot.yaw, 0.8);
      this.ctl.release();
      b.body.setLinearVelocity(BABYLON.Vector3.Zero());
      b.body.setAngularVelocity(BABYLON.Vector3.Zero());
      this.audio.place();
      this.rules.addToLayer(b, slot);
      this.ctl.block = null;
      yield* this.settle(b, slot);
    }
    topWithout(id) {
      return this.bm.blocks.reduce((t, b) => b.id === id ? t : Math.max(t, b.mesh.position.y), 0) + BLOCK.H / 2;
    }
    /** Tunggu fisika tenang sebelum giliran berakhir. */
    *settle(placed, slot) {
      this.phase = "settle";
      this.message = "Menunggu menara tenang…";
      this.settleInfo = slot;
      this.onChange();
      let calm = 0;
      for (let i = 0; i < 840 && calm < 90; i++) {
        yield;
        if (i % 6 === 0) {
          const s = this.bm.maxSpeed();
          calm = s.lin < 0.09 && s.ang < 0.14 ? calm + 6 : 0;
        }
      }
      const p = placed.mesh.position;
      if (this.rules.collapsed(-1)) {
        this.startCollapse(this.turns.index, "Menara tidak kuat setelah balok diletakkan");
        return;
      }
      if (slot.pos.y - p.y > RULES.dropLimit) this.rules.lose(placed);
      this.rules.prune(-1);
      this.turns.complete(this.turnClock);
      this.bm.snapshotRefs();
      this.settleInfo = null;
      this.beginTurn();
    }
    // ───── bot ─────
    *botTurn(diff, forced = false) {
      const cfg = BOT[diff], name = this.turns.current.name;
      if (!forced) yield* wait(0.6);
      if (this.phase === "dice") yield* this.rollDice();
      if (this.phase === "place") {
        yield* this.carryAndPlace(this.ai.chooseSlot(diff, this.ctl.block.id), 5.5);
        return;
      }
      this.thinking = true;
      this.message = `${name} sedang berpikir…`;
      this.onChange();
      let pool = this.targets.length ? this.targets.map((i) => this.bm.blocks[i]) : this.rules.legal();
      if (this.committed && this.ctl.block) pool = [this.ctl.block];
      const list = yield* this.ai.decide(diff, pool);
      for (let i = 0; i < cfg.think / 0.3; i++) {
        this.audio.think();
        yield* wait(0.3);
      }
      this.thinking = false;
      const tries = Math.min(diff === "easy" ? 3 : 10, list.length);
      const tolerance = diff === "easy" ? 0.3 : diff === "normal" ? 0.14 : 0.1;
      for (let t = 0; t < tries; t++) {
        const c = list[t], b = this.bm.blocks[c.blockId];
        this.highlightId = b.id;
        this.message = `${name} memilih balok${this.config.mode === "number" ? " nomor " + b.number : ` di lantai ${b.level + 1}`}`;
        this.onChange();
        yield* wait(t ? 0.25 : 0.7);
        let flickDir = 0;
        if (b.level <= this.rules.highestComplete() - 6 && Math.random() < BOT_FLICK[diff]) {
          if (this.flick(b, c.dir, 0.2 + Math.random() * 0.5)) {
            flickDir = c.dir;
            this.message = `${name} menyentil balok`;
            this.onChange();
            for (let i = 0; i < 150 && this.ctl.flicking; i++) yield;
          }
        }
        if (Math.abs(this.ctl.block === b ? this.ctl.disp() : 0) >= RULES.freeDistance || this.ctl.block === b && this.ctl.home.y - b.mesh.position.y > 0.3) break;
        this.grab(b, cfg.speed);
        const start = this.ctl.disp(), dir = Math.abs(start) > 0.3 ? Math.sign(start) : flickDir || c.dir;
        let aborted = false;
        for (let i = 0; i < 1500; i++) {
          this.ctl.target = dir * Math.min(3.25, Math.abs(start) + (i + 1) * PHYSICS.step * cfg.speed + 0.05);
          yield;
          const d = Math.abs(this.ctl.disp());
          if (d >= RULES.freeDistance) break;
          if (t < tries - 1 && d < 1.7 && i % 4 === 0 && this.dragged() > tolerance) {
            aborted = true;
            break;
          }
        }
        if (aborted) {
          this.message = `${name} merasa balok itu seret, mendorongnya kembali`;
          this.onChange();
          this.ctl.target = 0;
          for (let i = 0; i < 240 && Math.abs(this.ctl.disp()) > 0.04; i++) yield;
          this.ctl.clear();
          this.phase = "pick";
          yield* wait(0.2);
          continue;
        }
        break;
      }
      this.highlightId = -1;
      if (!this.ctl.flicking && this.ctl.mode === "axis") this.ctl.release();
      this.toPlace();
      yield* this.carryAndPlace(this.ai.chooseSlot(diff, this.ctl.block.id), diff === "easy" ? 6 : 5);
    }
    highlightId = -1;
    // ───── multiplayer ─────
    net;
    localSeat = 0;
    holding = false;
    tensionNow = 0;
    get online() {
      return !!this.net?.role;
    }
    get guest() {
      return this.net?.role === "guest";
    }
    /** Giliran pemain di perangkat ini (dipakai untuk input & HUD). */
    get myTurn() {
      return this.humanTurn && (!this.online || this.turns.index === this.localSeat);
    }
    /** Batalkan pilihan balok yang belum telanjur ditarik. */
    cancelPick() {
      if (this.guest) {
        this.holding = false;
        this.net.send({ k: "cancel" });
        return;
      }
      if (this.committed || !this.humanTurn) return;
      this.letGo();
      if (Math.abs(this.ctl.disp()) < 0.5) {
        this.ctl.clear();
        this.phase = "pick";
      }
    }
    /** Pemain keluar: kursinya diteruskan bot. */
    toBot(key) {
      const p = this.turns?.players.find((x) => x.key === key);
      if (!p || this.inMenu) return;
      p.isBot = true;
      p.difficulty = "normal";
      if (this.turns.current === p && ["dice", "pick", "pull", "place"].includes(this.phase) && !this.script) {
        if (this.ctl.mode !== "none") this.ctl.release();
        if (this.phase === "pull" && Math.abs(this.ctl.disp()) >= RULES.freeDistance) this.toPlace();
        this.hideGhosts();
        this.script = this.botTurn("normal", true);
      }
      this.onChange();
    }
    /** Tamu: siapkan menara yang sama dengan host (tanpa fisika sendiri). */
    startRemote(config, heights) {
      this.reset();
      this.config = config;
      this.inMenu = false;
      this.phase = "settle";
      this.message = "Menyusun menara…";
      this.bm.build(config.mode, false);
      this.bm.blocks.forEach((b, i) => {
        b.mesh.scaling.y = heights[i] / b.height;
      });
      this.env.shadow && this.bm.blocks.forEach((b) => this.env.shadow.addShadowCaster(b.mesh));
      this.turns = new TurnManager(config.players);
      this.camera.yaw = 0.5;
      this.camera.pitch = 0.27;
      this.camera.zoom = 1;
      this.onChange();
    }
    /** Tamu: terapkan keadaan dari host. */
    applyState(s) {
      const t = this.turns, V2 = (a) => new BABYLON.Vector3(a[0], a[1], a[2]), was = this.phase, turn = t.turnNo;
      t.index = s.index;
      t.turnNo = s.turnNo;
      t.lastSuccess = s.last;
      t.history.length = s.hist;
      s.players.forEach((p, i) => Object.assign(t.players[i], { name: p[0], isBot: p[1], difficulty: p[2], blocksPlaced: p[3], turns: p[4], totalTime: p[5] }));
      if (turn !== s.turnNo) {
        this.holding = false;
        this.ctl.clear();
        this.audio.turn(s.index === this.localSeat);
      }
      this.message = s.msg;
      this.thinking = s.think;
      this.timeLeft = s.time;
      this.targets = s.targets;
      this.committed = s.committed;
      this.highlightId = s.hi;
      this.tensionNow = s.tension;
      this.hostDrag = s.drag;
      this.camera.shake = s.shake;
      this.result = s.result;
      this.bm.layers = s.layers;
      s.layers.forEach((row, level) => row.forEach((id, slot) => {
        if (id !== null) {
          const b = this.bm.blocks[id];
          b.level = level;
          b.slot = slot;
        }
      }));
      this.bm.blocks.forEach((b) => {
        b.loose = false;
      });
      s.loose.forEach((id) => {
        this.bm.blocks[id].loose = true;
      });
      if (s.dice.length && s.dice.join() !== this.dice.values.join()) this.dice.show(s.dice);
      if (s.weather !== this.env.scenery.weather.kind) this.env.scenery.weather.set(s.weather);
      if (s.phase === "place" || s.phase === "moving") this.holding = this.holding && s.phase === "place";
      this.phase = this.holding && s.phase === "pick" ? "pull" : s.phase;
      const c = s.ctl;
      if (c) {
        const same = this.ctl.block?.id === c.id;
        this.ctl.block = this.bm.blocks[c.id];
        this.ctl.home = V2(c.home);
        this.ctl.axis = V2(c.axis);
        this.ctl.homeYaw = c.yaw;
        if (!this.holding || !same) this.ctl.mode = c.mode;
      } else if (!this.holding) this.ctl.clear();
      this.slots = s.slots.map((x) => ({ level: x.level, slot: x.slot, pos: V2(x.pos), yaw: x.yaw, label: "" }));
      if (this.phase === "place" && this.myTurn && !this.ghosts.length) this.drawGhosts();
      if (this.phase !== "place" || !this.myTurn) this.hideGhosts();
      if (was !== "collapse" && s.phase === "collapse") this.camera.shake = 1;
      if (was !== "over" && s.phase === "over" && s.result) this.audio.result(s.result.loser !== this.localSeat);
      this.onChange();
    }
    /** Jalankan simulasi sejauh dt detik (dipakai juga saat tab host tersembunyi). */
    advance(dt) {
      this.acc += dt;
      let n = 0;
      while (this.acc >= PHYSICS.step && n < 30) {
        this.tick();
        this.acc -= PHYSICS.step;
        n++;
      }
      if (n === 30) this.acc = 0;
      this.tensionNow = this.tension(dt);
    }
    marks = [];
    markOthers(id) {
      this.marks = this.bm.blocks.filter((o) => o.id !== id && !o.loose).map((b) => ({ b, x: b.mesh.position.x, z: b.mesh.position.z }));
    }
    /** Sejauh apa balok lain ikut terseret sejak balok aktif dipegang. */
    hostDrag = 0;
    dragged() {
      if (this.guest) return this.hostDrag;
      return this.marks.reduce((m, e) => Math.max(m, Math.hypot(e.b.mesh.position.x - e.x, e.b.mesh.position.z - e.z)), 0);
    }
    timeout() {
      const p = this.turns.current;
      p.timeouts++;
      this.timeLeft = 0;
      if (this.ctl.mode !== "none") this.ctl.release();
      if (this.phase === "pull" && Math.abs(this.ctl.disp()) >= RULES.freeDistance) this.toPlace();
      this.hideGhosts();
      const self = this;
      this.script = (function* () {
        self.message = "Waktu habis! Sistem menjalankan giliranmu secara acak";
        self.onChange();
        yield* wait(1.2);
        yield* self.botTurn("easy", true);
      })();
    }
    startCollapse(loser, reason) {
      if (this.phase === "collapse" || this.phase === "over") return;
      this.phase = "collapse";
      this.ctl.clear();
      this.hideGhosts();
      this.highlightId = -1;
      this.thinking = false;
      this.audio.friction(0);
      this.audio.collapse();
      this.camera.shake = 1;
      this.message = `Menara roboh! Disebabkan oleh ${this.turns.players[loser].name}`;
      const self = this;
      this.script = (function* () {
        for (let i = 0; i < 420; i++) {
          yield;
          self.camera.shake = Math.max(0, 1 - i / 150);
        }
        self.phase = "over";
        self.result = { loser, ranking: self.turns.ranking(loser), reason, turns: self.turns.history.length, duration: self.duration };
        self.audio.result(self.online ? loser !== self.localSeat : self.turns.players[loser].isBot);
        self.script = null;
        self.onChange();
      })();
      this.onChange();
    }
    /** Satu langkah simulasi (1/120 dtk). */
    tick() {
      this.tickNo++;
      this.ctl.update();
      if (this.script) {
        const s = this.script;
        if (s.next().done && this.script === s) this.script = null;
      }
      this.physics.step();
      if (this.inMenu || this.phase === "over" || this.phase === "collapse") return;
      const active = ["dice", "pick", "pull", "place", "moving"].includes(this.phase);
      this.duration += PHYSICS.step;
      if (active) this.turnClock += PHYSICS.step;
      if (this.humanTurn && this.config.turnTimer > 0) {
        this.timeLeft -= PHYSICS.step;
        if (this.timeLeft <= 0) this.timeout();
      }
      if (this.humanTurn && this.phase === "pull" && this.ctl.block) {
        const d = Math.abs(this.ctl.disp());
        if (d >= RULES.commitDistance) this.committed = true;
        const holding = this.ctl.mode === "axis";
        if (d >= RULES.freeDistance || !holding && this.committed && this.ctl.home.y - this.ctl.block.mesh.position.y > 0.3) {
          const b = this.ctl.block;
          this.toPlace();
          if (holding) this.ctl.carry(b.mesh.position, this.ctl.homeYaw, 3);
          this.audio.friction(0);
        }
      }
      if (active && this.tickNo % 6 === 0) {
        const act = this.ctl.block ? this.ctl.block.id : -1;
        if (this.rules.collapsed(act)) {
          const loser = this.touched || this.turns.lastSuccess < 0 ? this.turns.index : this.turns.lastSuccess;
          this.startCollapse(loser, "Balok-balok ambruk berjatuhan");
        }
      }
      if (this.tickNo % 60 === 0 && this.humanTurn && (this.phase === "pick" || this.phase === "pull") && this.bm.maxSpeed(this.ctl.block?.id ?? -1).lin < 0.15 && this.rules.prune(this.ctl.block?.id ?? -1)) {
        this.message = "Ada balok tercecer, tapi menara masih aman";
        if (this.targets.length && this.targets.every((i) => this.bm.blocks[i].loose) && !this.ctl.block) this.phase = "dice";
        this.onChange();
      }
      if (this.tickNo % 30 === 0) {
        const w = this.bm.maxSpeed(this.ctl.block?.id ?? -1).lin;
        if (w > 0.25 && this.turns?.history.length + this.removedCount > 0) {
          this.audio.creak(Math.min(1, w / 2));
        }
      }
      if (this.tickNo % 4 === 0) this.audio.friction(this.ctl.mode === "axis" && Math.abs(this.ctl.target - this.ctl.disp()) > 0.03 ? this.ctl.speed : 0);
    }
    frame(dt) {
      if (this.guest && !this.inMenu) this.net.guestFrame(dt);
      else if (!this.paused && !this.manual) {
        this.acc += dt;
        let n = 0;
        while (this.acc >= PHYSICS.step && n < 8) {
          this.tick();
          this.acc -= PHYSICS.step;
          n++;
        }
        if (n === 8) this.acc = 0;
      }
      if (!this.guest) this.tensionNow = this.paused ? 0 : this.tension(dt);
      this.net?.hostSync(dt);
      this.env.scenery.update(dt, this.inMenu ? 0 : this.tensionNow);
      if (this.inMenu) {
        this.menuT += dt;
        this.camera.yaw = 0.5 + Math.sin(this.menuT * 0.14) * 0.45;
        this.camera.pitch = 0.15 + Math.sin(this.menuT * 0.09) * 0.03;
      }
      this.camera.update(dt, this.bm.topY() > 20 || this.phase === "collapse" ? this.lastTop : this.lastTop = this.bm.topY());
    }
    lastTop = 11;
    senseT = 0;
    sensed = 0;
    held = [0, 0, 0];
    /** Seberapa genting menara (untuk reaksi warga kafe): 0 santai, 1 tegang, 2 panik, 3 roboh.
     *  Sengaja pelit: menarik/meletakkan balok biasa TIDAK membuat mereka bereaksi. */
    tension(dt) {
      if (this.inMenu) return 0;
      if (this.phase === "collapse") return 2;
      if (this.phase === "over") return 3;
      if ((this.senseT -= dt) > 0) return this.sensed;
      this.senseT = 0.1;
      const handling = this.phase === "pull" || this.phase === "moving" || this.phase === "settle";
      let now = 0;
      if (handling && this.removedCount + (this.ctl.block ? 1 : 0) > 0) {
        const speed = this.bm.maxSpeed(this.ctl.block?.id ?? -1).lin, drift = this.dragged();
        if (speed > 1.8 || drift > 1) now = 2;
        else if (speed > 0.8 || drift > 0.55 || this.precarious()) now = 1;
      }
      this.held[1] = now >= 1 ? this.held[1] + 1 : 0;
      this.held[2] = now >= 2 ? this.held[2] + 1 : 0;
      this.sensed = this.held[2] >= 3 ? 2 : this.held[1] >= 6 ? 1 : 0;
      return this.sensed;
    }
    /** Menara di tahap rawan: lantai tinggal bertumpu pada satu balok pinggir, atau bagian atas miring. */
    precarious() {
      const b = this.ctl.block;
      if (b && this.phase === "pull" && Math.abs(this.ctl.disp()) > 1.2) {
        const rest = (this.bm.layers[b.level] || []).filter((id) => id !== null && id !== b.id);
        if (rest.length === 1 && this.bm.blocks[rest[0]].slot !== 1) return true;
      }
      for (let i = this.bm.layers.length - 1; i > 3; i--) {
        const ids = this.bm.layers[i];
        if (!ids.every((id) => id !== null && id !== b?.id)) continue;
        const x = ids.reduce((s, id) => s + this.bm.blocks[id].mesh.position.x, 0) / 3;
        const z = ids.reduce((s, id) => s + this.bm.blocks[id].mesh.position.z, 0) / 3;
        return Math.hypot(x, z) > 0.55;
      }
      return false;
    }
  };

  // src/interaction.ts
  var InteractionManager = class {
    constructor(game, canvas2, onHint) {
      this.game = game;
      this.canvas = canvas2;
      this.onHint = onHint;
      canvas2.addEventListener("pointerdown", (e) => this.down(e));
      canvas2.addEventListener("pointermove", (e) => this.move(e));
      for (const t of ["pointerup", "pointercancel"]) canvas2.addEventListener(t, (e) => this.up(e));
      canvas2.addEventListener("wheel", (e) => {
        e.preventDefault();
        game.camera.addZoom(e.deltaY);
      }, { passive: false });
      canvas2.addEventListener("contextmenu", (e) => e.preventDefault());
      window.addEventListener("keydown", (e) => this.key(e, true));
      window.addEventListener("keyup", (e) => this.key(e, false));
      window.addEventListener("blur", () => {
        this.drag = null;
        this.pointers.clear();
        this.setHold(0);
        if (game.ctl.mode === "axis" && game.humanTurn) game.letGo();
      });
      game.scene.onBeforeRenderObservable.add(() => this.update());
    }
    game;
    canvas;
    onHint;
    pointers = /* @__PURE__ */ new Map();
    drag = null;
    hover = -1;
    hoverText = "";
    snap = -1;
    pinch = 0;
    hold = 0;
    outlined = /* @__PURE__ */ new Set();
    tool = "pull";
    onTool = () => {
    };
    charge = null;
    setTool(t) {
      this.tool = t;
      this.cancelCharge();
      if (this.game.ctl.mode === "axis" && this.game.myTurn) this.game.letGo();
      this.onTool();
    }
    power() {
      return this.charge ? Math.min(1, (performance.now() - this.charge.t0) / 1e3 / FLICK.chargeSeconds) : 0;
    }
    cancelCharge() {
      this.charge = null;
      document.getElementById("meter").hidden = true;
    }
    pickFull(x, y) {
      const r = this.canvas.getBoundingClientRect();
      return this.game.scene.pick(x - r.left, y - r.top, (m) => m.isPickable && !!m.metadata);
    }
    pick(x, y) {
      const r = this.canvas.getBoundingClientRect();
      const hit = this.game.scene.pick(x - r.left, y - r.top, (m) => m.isPickable && !!m.metadata);
      return hit?.hit ? hit.pickedMesh.metadata : null;
    }
    project(p) {
      const g = this.game, r = this.canvas.getBoundingClientRect();
      const v = BABYLON.Vector3.Project(
        p,
        BABYLON.Matrix.Identity(),
        g.scene.getTransformMatrix(),
        new BABYLON.Viewport(0, 0, r.width, r.height)
      );
      return { x: v.x + r.left, y: v.y + r.top };
    }
    /** Arah layar (px per unit) untuk sumbu balok, termasuk komponen "mendekat/menjauh". */
    screenDir(b, axis) {
      const p = b.mesh.position, a = this.project(p), c = this.project(p.add(axis));
      const toCam = this.game.camera.cam.position.subtract(p);
      toCam.y = 0;
      toCam.normalize();
      return { x: c.x - a.x, y: c.y - a.y + 40 * BABYLON.Vector3.Dot(axis, toCam) };
    }
    /** Label tombol arah untuk mode klik. */
    dirLabel(sign) {
      const c = this.game.ctl;
      if (!c.block) return "";
      const d = this.screenDir(c.block, c.axis), x = d.x * sign, y = d.y * sign;
      if (Math.abs(x) > Math.abs(y)) return x > 0 ? "Geser ke kanan ▶" : "◀ Geser ke kiri";
      return y > 0 ? "▼ Tarik ke arahku" : "▲ Dorong menjauh";
    }
    down(e) {
      const g = this.game;
      g.audio.unlock();
      this.canvas.setPointerCapture?.(e.pointerId);
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 2) {
        this.cancelCharge();
        if (g.myTurn && g.ctl.mode !== "none" && this.drag?.kind !== "orbit") g.letGo();
        this.drag = null;
        this.pinch = this.span();
        return;
      }
      const md = e.button === 0 ? this.pick(e.clientX, e.clientY) : null;
      if (md && g.myTurn && !g.paused) {
        if (md.ghost !== void 0) {
          g.placeAt(md.ghost);
          return;
        }
        if (md.blockId !== void 0) {
          const b = g.bm.blocks[md.blockId];
          if (g.phase === "place" && g.ctl.block === b && g.settings.interaction === "drag") {
            g.ctl.carry(b.mesh.position, g.ctl.homeYaw, 7);
            this.drag = { kind: "carry", x: e.clientX, y: e.clientY, start: 0, id: e.pointerId };
            return;
          }
          if (this.tool === "flick" && (g.phase === "pick" || g.phase === "pull")) {
            const why = g.canPick(b);
            if (why) {
              this.onHint(why, e.clientX, e.clientY);
            } else {
              const hit = this.pickFull(e.clientX, e.clientY), axis = g.bm.axisOf(b);
              const side = BABYLON.Vector3.Dot(hit.pickedPoint.subtract(b.mesh.position), axis);
              this.charge = { id: b.id, dir: side > 0 ? -1 : 1, t0: performance.now(), pointer: e.pointerId, x: e.clientX, y: e.clientY };
              return;
            }
          }
          if (this.tool === "pull" && (g.phase === "pick" || g.phase === "pull")) {
            const why = g.canPick(b);
            if (why) {
              this.onHint(why, e.clientX, e.clientY);
            } else {
              if (g.ctl.block && g.ctl.block !== b) g.ctl.clear();
              g.grab(b);
              if (g.settings.interaction === "drag") {
                this.drag = { kind: "pull", x: e.clientX, y: e.clientY, start: g.ctl.disp(), dir: this.screenDir(b, g.ctl.axis), id: e.pointerId };
              }
              return;
            }
          }
        }
      }
      this.drag = { kind: "orbit", x: e.clientX, y: e.clientY, start: 0, id: e.pointerId };
    }
    span() {
      const [a, b] = [...this.pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    }
    move(e) {
      const g = this.game;
      if (this.pointers.has(e.pointerId)) this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.pointers.size === 2) {
        const s = this.span();
        g.camera.addZoom((this.pinch - s) * 3);
        this.pinch = s;
        return;
      }
      const d = this.drag;
      if (!d) {
        if (e.pointerType === "mouse") {
          const md = g.inMenu ? null : this.pick(e.clientX, e.clientY);
          this.hover = md?.blockId ?? -1;
          this.hoverText = "";
          if (this.hover >= 0 && g.myTurn && (g.phase === "pick" || g.phase === "pull")) this.hoverText = g.canPick(g.bm.blocks[this.hover]);
        }
        return;
      }
      if (d.id !== e.pointerId) return;
      if (d.kind === "orbit") {
        g.camera.orbit(e.clientX - d.x, e.clientY - d.y);
        d.x = e.clientX;
        d.y = e.clientY;
        return;
      }
      if (!g.myTurn) {
        this.drag = null;
        return;
      }
      if (d.kind === "pull" && g.phase === "pull") {
        const len2 = Math.max(900, d.dir.x ** 2 + d.dir.y ** 2);
        const amt = ((e.clientX - d.x) * d.dir.x + (e.clientY - d.y) * d.dir.y) / len2;
        g.ctl.target = Math.max(-3.3, Math.min(3.3, d.start + amt));
      } else if (g.phase === "place") {
        if (d.kind === "pull") {
          d.kind = "carry";
          g.ctl.maxSpeed = 7;
        }
        this.carryTo(e.clientX, e.clientY);
      }
    }
    carryTo(x, y) {
      const g = this.game, r = this.canvas.getBoundingClientRect();
      this.snap = -1;
      let best = 80;
      g.slots.forEach((s, i) => {
        const q = this.project(s.pos), dist = Math.hypot(q.x - x, q.y - y);
        if (dist < best) {
          best = dist;
          this.snap = i;
        }
      });
      if (this.snap >= 0) {
        const s = g.slots[this.snap];
        g.ctl.carry(s.pos.add(new BABYLON.Vector3(0, 0.6, 0)), s.yaw, 7);
        return;
      }
      const ray = g.scene.createPickingRay(x - r.left, y - r.top, BABYLON.Matrix.Identity(), g.camera.cam);
      const n = g.camera.cam.position.clone();
      n.y = 0;
      n.normalize();
      const t = -BABYLON.Vector3.Dot(ray.origin, n) / BABYLON.Vector3.Dot(ray.direction, n);
      const p = ray.origin.add(ray.direction.scale(t));
      p.y = Math.max(0.4, Math.min(g.bm.topY() + 4, p.y));
      const rad = Math.hypot(p.x, p.z), top = g.slots[0] ? g.slots[0].pos.y : 11;
      if (p.y < top + 0.6 && rad < 3.6) {
        const side = new BABYLON.Vector3(n.z, 0, -n.x);
        const sign = BABYLON.Vector3.Dot(p, side) >= 0 ? 1 : -1;
        p.copyFrom(side.scale(3.6 * sign).add(new BABYLON.Vector3(0, p.y, 0)));
      }
      g.ctl.carry(p, g.slots[0]?.yaw ?? 0, 7);
    }
    up(e) {
      this.pointers.delete(e.pointerId);
      if (this.charge && this.charge.pointer === e.pointerId) {
        const c = this.charge, pw = this.power();
        this.cancelCharge();
        if (e.type === "pointerup" && this.game.myTurn && !this.game.paused) this.game.flick(this.game.bm.blocks[c.id], c.dir, pw);
        return;
      }
      const d = this.drag, g = this.game;
      if (!d || d.id !== e.pointerId) return;
      this.drag = null;
      if (d.kind === "orbit" || !g.myTurn) return;
      if (d.kind === "carry" && this.snap >= 0) {
        const i = this.snap;
        this.snap = -1;
        g.placeAt(i);
      } else g.letGo();
    }
    /** Tombol arah (mode klik): tahan untuk menggerakkan. */
    setHold(v) {
      this.hold = v;
      const g = this.game;
      if (v && g.myTurn && g.ctl.block && g.phase === "pull") {
        if (g.ctl.mode !== "axis") g.grab(g.ctl.block);
        g.ctl.maxSpeed = 1.6;
      }
      if (!v && g.ctl.mode === "axis" && !this.drag) g.ctl.target = g.ctl.disp();
    }
    key(e, down) {
      const g = this.game;
      if (g.inMenu || e.target.matches?.("input,select") || e.target.matches?.("button") && (e.key === " " || e.key === "Enter")) return;
      if (e.key === "f" && down && !e.repeat) {
        this.setTool(this.tool === "pull" ? "flick" : "pull");
        return;
      }
      if (e.key === "r" && down) {
        g.camera.recenter();
        return;
      }
      if (e.key === "q") g.camera.yaw -= 0.15;
      else if (e.key === "e") g.camera.yaw += 0.15;
      else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        if (!g.ctl.block) return;
        const d = this.screenDir(g.ctl.block, g.ctl.axis), s = (e.key === "ArrowRight" ? 1 : -1) * (d.x >= 0 ? 1 : -1);
        this.setHold(down ? s : 0);
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        if (!g.ctl.block) return;
        const d = this.screenDir(g.ctl.block, g.ctl.axis), s = (e.key === "ArrowDown" ? 1 : -1) * (d.y >= 0 ? 1 : -1);
        this.setHold(down ? s : 0);
      } else if (down && e.key === "Enter" && g.myTurn) g.letGo();
      else if (down && e.key === " ") {
        e.preventDefault();
        if (g.myTurn) g.humanRoll();
      } else if (down && ["1", "2", "3"].includes(e.key) && g.myTurn) g.placeAt(+e.key - 1);
    }
    outline(id, color, width = 0.045) {
      const m = this.game.bm.blocks[id]?.mesh;
      if (!m) return;
      m.renderOutline = true;
      m.outlineColor = color;
      m.outlineWidth = width;
      m.renderOverlay = true;
      m.overlayColor = color;
      m.overlayAlpha = 0.22;
      this.outlined.add(id);
    }
    update() {
      const g = this.game;
      if (this.hold && g.myTurn && g.phase === "pull" && g.ctl.mode === "axis") {
        g.ctl.target = Math.max(-3.3, Math.min(3.3, g.ctl.disp() + this.hold * 0.25));
      }
      if (this.charge) {
        if (!g.myTurn || g.paused) this.cancelCharge();
        else {
          const m = document.getElementById("meter"), pw = this.power();
          m.hidden = false;
          m.style.left = this.charge.x - 40 + "px";
          m.style.top = this.charge.y - 34 + "px";
          m.firstElementChild.style.width = Math.round(8 + pw * 92) + "%";
        }
      }
      for (const id of this.outlined) {
        const m = g.bm.blocks[id]?.mesh;
        if (m) {
          m.renderOutline = false;
          m.renderOverlay = false;
        }
      }
      this.outlined.clear();
      if (g.inMenu) return;
      const C = BABYLON.Color3;
      g.targets.forEach((id) => {
        if (g.phase === "pick" || g.phase === "pull") this.outline(id, new C(1, 0.75, 0.1));
      });
      if (this.hover >= 0 && g.myTurn && (g.phase === "pick" || g.phase === "pull")) this.outline(this.hover, this.hoverText ? new C(0.95, 0.25, 0.2) : new C(0.35, 0.95, 0.5));
      if (g.ctl.block && g.phase !== "settle") this.outline(g.ctl.block.id, new C(1, 0.82, 0.25));
      if (g.highlightId >= 0) this.outline(g.highlightId, new C(0.3, 0.75, 1), 0.07);
      this.canvas.style.cursor = this.drag ? "grabbing" : this.hover >= 0 && g.myTurn && !this.hoverText ? this.tool === "flick" ? "pointer" : "grab" : "default";
      if (this.snap >= 0) g.ghosts.forEach((m, i) => m.scaling.setAll(i === this.snap ? 1.08 : 1));
    }
  };

  // node_modules/peerjs-js-binarypack/dist/binarypack.mjs
  var $e8379818650e2442$export$93654d4f2d6cd524 = class {
    constructor() {
      this.encoder = new TextEncoder();
      this._pieces = [];
      this._parts = [];
    }
    append_buffer(data) {
      this.flush();
      this._parts.push(data);
    }
    append(data) {
      this._pieces.push(data);
    }
    flush() {
      if (this._pieces.length > 0) {
        const buf = new Uint8Array(this._pieces);
        this._parts.push(buf);
        this._pieces = [];
      }
    }
    toArrayBuffer() {
      const buffer = [];
      for (const part of this._parts) buffer.push(part);
      return $e8379818650e2442$var$concatArrayBuffers(buffer).buffer;
    }
  };
  function $e8379818650e2442$var$concatArrayBuffers(bufs) {
    let size = 0;
    for (const buf of bufs) size += buf.byteLength;
    const result = new Uint8Array(size);
    let offset = 0;
    for (const buf of bufs) {
      const view = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
      result.set(view, offset);
      offset += buf.byteLength;
    }
    return result;
  }
  function $0cfd7828ad59115f$export$417857010dc9287f(data) {
    const unpacker = new $0cfd7828ad59115f$var$Unpacker(data);
    return unpacker.unpack();
  }
  function $0cfd7828ad59115f$export$2a703dbb0cb35339(data) {
    const packer = new $0cfd7828ad59115f$export$b9ec4b114aa40074();
    const res = packer.pack(data);
    if (res instanceof Promise) return res.then(() => packer.getBuffer());
    return packer.getBuffer();
  }
  var $0cfd7828ad59115f$var$Unpacker = class {
    constructor(data) {
      this.index = 0;
      this.dataBuffer = data;
      this.dataView = new Uint8Array(this.dataBuffer);
      this.length = this.dataBuffer.byteLength;
    }
    unpack() {
      const type = this.unpack_uint8();
      if (type < 128) return type;
      else if ((type ^ 224) < 32) return (type ^ 224) - 32;
      let size;
      if ((size = type ^ 160) <= 15) return this.unpack_raw(size);
      else if ((size = type ^ 176) <= 15) return this.unpack_string(size);
      else if ((size = type ^ 144) <= 15) return this.unpack_array(size);
      else if ((size = type ^ 128) <= 15) return this.unpack_map(size);
      switch (type) {
        case 192:
          return null;
        case 193:
          return void 0;
        case 194:
          return false;
        case 195:
          return true;
        case 202:
          return this.unpack_float();
        case 203:
          return this.unpack_double();
        case 204:
          return this.unpack_uint8();
        case 205:
          return this.unpack_uint16();
        case 206:
          return this.unpack_uint32();
        case 207:
          return this.unpack_uint64();
        case 208:
          return this.unpack_int8();
        case 209:
          return this.unpack_int16();
        case 210:
          return this.unpack_int32();
        case 211:
          return this.unpack_int64();
        case 212:
          return void 0;
        case 213:
          return void 0;
        case 214:
          return void 0;
        case 215:
          return void 0;
        case 216:
          size = this.unpack_uint16();
          return this.unpack_string(size);
        case 217:
          size = this.unpack_uint32();
          return this.unpack_string(size);
        case 218:
          size = this.unpack_uint16();
          return this.unpack_raw(size);
        case 219:
          size = this.unpack_uint32();
          return this.unpack_raw(size);
        case 220:
          size = this.unpack_uint16();
          return this.unpack_array(size);
        case 221:
          size = this.unpack_uint32();
          return this.unpack_array(size);
        case 222:
          size = this.unpack_uint16();
          return this.unpack_map(size);
        case 223:
          size = this.unpack_uint32();
          return this.unpack_map(size);
      }
    }
    unpack_uint8() {
      const byte = this.dataView[this.index] & 255;
      this.index++;
      return byte;
    }
    unpack_uint16() {
      const bytes = this.read(2);
      const uint16 = (bytes[0] & 255) * 256 + (bytes[1] & 255);
      this.index += 2;
      return uint16;
    }
    unpack_uint32() {
      const bytes = this.read(4);
      const uint32 = ((bytes[0] * 256 + bytes[1]) * 256 + bytes[2]) * 256 + bytes[3];
      this.index += 4;
      return uint32;
    }
    unpack_uint64() {
      const bytes = this.read(8);
      const uint64 = ((((((bytes[0] * 256 + bytes[1]) * 256 + bytes[2]) * 256 + bytes[3]) * 256 + bytes[4]) * 256 + bytes[5]) * 256 + bytes[6]) * 256 + bytes[7];
      this.index += 8;
      return uint64;
    }
    unpack_int8() {
      const uint8 = this.unpack_uint8();
      return uint8 < 128 ? uint8 : uint8 - 256;
    }
    unpack_int16() {
      const uint16 = this.unpack_uint16();
      return uint16 < 32768 ? uint16 : uint16 - 65536;
    }
    unpack_int32() {
      const uint32 = this.unpack_uint32();
      return uint32 < 2 ** 31 ? uint32 : uint32 - 2 ** 32;
    }
    unpack_int64() {
      const uint64 = this.unpack_uint64();
      return uint64 < 2 ** 63 ? uint64 : uint64 - 2 ** 64;
    }
    unpack_raw(size) {
      if (this.length < this.index + size) throw new Error(`BinaryPackFailure: index is out of range ${this.index} ${size} ${this.length}`);
      const buf = this.dataBuffer.slice(this.index, this.index + size);
      this.index += size;
      return buf;
    }
    unpack_string(size) {
      const bytes = this.read(size);
      let i = 0;
      let str = "";
      let c;
      let code;
      while (i < size) {
        c = bytes[i];
        if (c < 160) {
          code = c;
          i++;
        } else if ((c ^ 192) < 32) {
          code = (c & 31) << 6 | bytes[i + 1] & 63;
          i += 2;
        } else if ((c ^ 224) < 16) {
          code = (c & 15) << 12 | (bytes[i + 1] & 63) << 6 | bytes[i + 2] & 63;
          i += 3;
        } else {
          code = (c & 7) << 18 | (bytes[i + 1] & 63) << 12 | (bytes[i + 2] & 63) << 6 | bytes[i + 3] & 63;
          i += 4;
        }
        str += String.fromCodePoint(code);
      }
      this.index += size;
      return str;
    }
    unpack_array(size) {
      const objects = new Array(size);
      for (let i = 0; i < size; i++) objects[i] = this.unpack();
      return objects;
    }
    unpack_map(size) {
      const map = {};
      for (let i = 0; i < size; i++) {
        const key = this.unpack();
        map[key] = this.unpack();
      }
      return map;
    }
    unpack_float() {
      const uint32 = this.unpack_uint32();
      const sign = uint32 >> 31;
      const exp = (uint32 >> 23 & 255) - 127;
      const fraction = uint32 & 8388607 | 8388608;
      return (sign === 0 ? 1 : -1) * fraction * 2 ** (exp - 23);
    }
    unpack_double() {
      const h32 = this.unpack_uint32();
      const l32 = this.unpack_uint32();
      const sign = h32 >> 31;
      const exp = (h32 >> 20 & 2047) - 1023;
      const hfrac = h32 & 1048575 | 1048576;
      const frac = hfrac * 2 ** (exp - 20) + l32 * 2 ** (exp - 52);
      return (sign === 0 ? 1 : -1) * frac;
    }
    read(length) {
      const j = this.index;
      if (j + length <= this.length) return this.dataView.subarray(j, j + length);
      else throw new Error("BinaryPackFailure: read index out of range");
    }
  };
  var $0cfd7828ad59115f$export$b9ec4b114aa40074 = class {
    getBuffer() {
      return this._bufferBuilder.toArrayBuffer();
    }
    pack(value) {
      if (typeof value === "string") this.pack_string(value);
      else if (typeof value === "number") {
        if (Math.floor(value) === value) this.pack_integer(value);
        else this.pack_double(value);
      } else if (typeof value === "boolean") {
        if (value === true) this._bufferBuilder.append(195);
        else if (value === false) this._bufferBuilder.append(194);
      } else if (value === void 0) this._bufferBuilder.append(192);
      else if (typeof value === "object") {
        if (value === null) this._bufferBuilder.append(192);
        else {
          const constructor = value.constructor;
          if (value instanceof Array) {
            const res = this.pack_array(value);
            if (res instanceof Promise) return res.then(() => this._bufferBuilder.flush());
          } else if (value instanceof ArrayBuffer) this.pack_bin(new Uint8Array(value));
          else if ("BYTES_PER_ELEMENT" in value) {
            const v = value;
            this.pack_bin(new Uint8Array(v.buffer, v.byteOffset, v.byteLength));
          } else if (value instanceof Date) this.pack_string(value.toString());
          else if (value instanceof Blob) return value.arrayBuffer().then((buffer) => {
            this.pack_bin(new Uint8Array(buffer));
            this._bufferBuilder.flush();
          });
          else if (constructor == Object || constructor.toString().startsWith("class")) {
            const res = this.pack_object(value);
            if (res instanceof Promise) return res.then(() => this._bufferBuilder.flush());
          } else throw new Error(`Type "${constructor.toString()}" not yet supported`);
        }
      } else throw new Error(`Type "${typeof value}" not yet supported`);
      this._bufferBuilder.flush();
    }
    pack_bin(blob) {
      const length = blob.length;
      if (length <= 15) this.pack_uint8(160 + length);
      else if (length <= 65535) {
        this._bufferBuilder.append(218);
        this.pack_uint16(length);
      } else if (length <= 4294967295) {
        this._bufferBuilder.append(219);
        this.pack_uint32(length);
      } else throw new Error("Invalid length");
      this._bufferBuilder.append_buffer(blob);
    }
    pack_string(str) {
      const encoded = this._textEncoder.encode(str);
      const length = encoded.length;
      if (length <= 15) this.pack_uint8(176 + length);
      else if (length <= 65535) {
        this._bufferBuilder.append(216);
        this.pack_uint16(length);
      } else if (length <= 4294967295) {
        this._bufferBuilder.append(217);
        this.pack_uint32(length);
      } else throw new Error("Invalid length");
      this._bufferBuilder.append_buffer(encoded);
    }
    pack_array(ary) {
      const length = ary.length;
      if (length <= 15) this.pack_uint8(144 + length);
      else if (length <= 65535) {
        this._bufferBuilder.append(220);
        this.pack_uint16(length);
      } else if (length <= 4294967295) {
        this._bufferBuilder.append(221);
        this.pack_uint32(length);
      } else throw new Error("Invalid length");
      const packNext = (index) => {
        if (index < length) {
          const res = this.pack(ary[index]);
          if (res instanceof Promise) return res.then(() => packNext(index + 1));
          return packNext(index + 1);
        }
      };
      return packNext(0);
    }
    pack_integer(num2) {
      if (num2 >= -32 && num2 <= 127) this._bufferBuilder.append(num2 & 255);
      else if (num2 >= 0 && num2 <= 255) {
        this._bufferBuilder.append(204);
        this.pack_uint8(num2);
      } else if (num2 >= -128 && num2 <= 127) {
        this._bufferBuilder.append(208);
        this.pack_int8(num2);
      } else if (num2 >= 0 && num2 <= 65535) {
        this._bufferBuilder.append(205);
        this.pack_uint16(num2);
      } else if (num2 >= -32768 && num2 <= 32767) {
        this._bufferBuilder.append(209);
        this.pack_int16(num2);
      } else if (num2 >= 0 && num2 <= 4294967295) {
        this._bufferBuilder.append(206);
        this.pack_uint32(num2);
      } else if (num2 >= -2147483648 && num2 <= 2147483647) {
        this._bufferBuilder.append(210);
        this.pack_int32(num2);
      } else if (num2 >= -9223372036854776e3 && num2 <= 9223372036854776e3) {
        this._bufferBuilder.append(211);
        this.pack_int64(num2);
      } else if (num2 >= 0 && num2 <= 18446744073709552e3) {
        this._bufferBuilder.append(207);
        this.pack_uint64(num2);
      } else throw new Error("Invalid integer");
    }
    pack_double(num2) {
      let sign = 0;
      if (num2 < 0) {
        sign = 1;
        num2 = -num2;
      }
      const exp = Math.floor(Math.log(num2) / Math.LN2);
      const frac0 = num2 / 2 ** exp - 1;
      const frac1 = Math.floor(frac0 * 2 ** 52);
      const b32 = 2 ** 32;
      const h32 = sign << 31 | exp + 1023 << 20 | frac1 / b32 & 1048575;
      const l32 = frac1 % b32;
      this._bufferBuilder.append(203);
      this.pack_int32(h32);
      this.pack_int32(l32);
    }
    pack_object(obj) {
      const keys = Object.keys(obj);
      const length = keys.length;
      if (length <= 15) this.pack_uint8(128 + length);
      else if (length <= 65535) {
        this._bufferBuilder.append(222);
        this.pack_uint16(length);
      } else if (length <= 4294967295) {
        this._bufferBuilder.append(223);
        this.pack_uint32(length);
      } else throw new Error("Invalid length");
      const packNext = (index) => {
        if (index < keys.length) {
          const prop = keys[index];
          if (obj.hasOwnProperty(prop)) {
            this.pack(prop);
            const res = this.pack(obj[prop]);
            if (res instanceof Promise) return res.then(() => packNext(index + 1));
          }
          return packNext(index + 1);
        }
      };
      return packNext(0);
    }
    pack_uint8(num2) {
      this._bufferBuilder.append(num2);
    }
    pack_uint16(num2) {
      this._bufferBuilder.append(num2 >> 8);
      this._bufferBuilder.append(num2 & 255);
    }
    pack_uint32(num2) {
      const n = num2 & 4294967295;
      this._bufferBuilder.append((n & 4278190080) >>> 24);
      this._bufferBuilder.append((n & 16711680) >>> 16);
      this._bufferBuilder.append((n & 65280) >>> 8);
      this._bufferBuilder.append(n & 255);
    }
    pack_uint64(num2) {
      const high = num2 / 2 ** 32;
      const low = num2 % 2 ** 32;
      this._bufferBuilder.append((high & 4278190080) >>> 24);
      this._bufferBuilder.append((high & 16711680) >>> 16);
      this._bufferBuilder.append((high & 65280) >>> 8);
      this._bufferBuilder.append(high & 255);
      this._bufferBuilder.append((low & 4278190080) >>> 24);
      this._bufferBuilder.append((low & 16711680) >>> 16);
      this._bufferBuilder.append((low & 65280) >>> 8);
      this._bufferBuilder.append(low & 255);
    }
    pack_int8(num2) {
      this._bufferBuilder.append(num2 & 255);
    }
    pack_int16(num2) {
      this._bufferBuilder.append((num2 & 65280) >> 8);
      this._bufferBuilder.append(num2 & 255);
    }
    pack_int32(num2) {
      this._bufferBuilder.append(num2 >>> 24 & 255);
      this._bufferBuilder.append((num2 & 16711680) >>> 16);
      this._bufferBuilder.append((num2 & 65280) >>> 8);
      this._bufferBuilder.append(num2 & 255);
    }
    pack_int64(num2) {
      const high = Math.floor(num2 / 2 ** 32);
      const low = num2 % 2 ** 32;
      this._bufferBuilder.append((high & 4278190080) >>> 24);
      this._bufferBuilder.append((high & 16711680) >>> 16);
      this._bufferBuilder.append((high & 65280) >>> 8);
      this._bufferBuilder.append(high & 255);
      this._bufferBuilder.append((low & 4278190080) >>> 24);
      this._bufferBuilder.append((low & 16711680) >>> 16);
      this._bufferBuilder.append((low & 65280) >>> 8);
      this._bufferBuilder.append(low & 255);
    }
    constructor() {
      this._bufferBuilder = new (0, $e8379818650e2442$export$93654d4f2d6cd524)();
      this._textEncoder = new TextEncoder();
    }
  };

  // node_modules/webrtc-adapter/src/js/utils.js
  var logDisabled_ = true;
  var deprecationWarnings_ = true;
  function extractVersion(uastring, expr, pos) {
    const match = uastring.match(expr);
    return match && match.length >= pos && parseFloat(match[pos], 10);
  }
  function wrapPeerConnectionEvent(window2, eventNameToWrap, wrapper) {
    if (!window2.RTCPeerConnection) {
      return;
    }
    const addEventListener = Object.getOwnPropertyDescriptor(
      EventTarget.prototype,
      "addEventListener"
    );
    if (!addEventListener.writable) {
      log("Unable to polyfill events");
      return;
    }
    const proto = window2.RTCPeerConnection.prototype;
    const nativeAddEventListener = proto.addEventListener;
    proto.addEventListener = function(nativeEventName, cb) {
      if (nativeEventName !== eventNameToWrap) {
        return nativeAddEventListener.apply(this, arguments);
      }
      const wrappedCallback = (e) => {
        const modifiedEvent = wrapper(e);
        if (modifiedEvent) {
          if (cb.handleEvent) {
            cb.handleEvent(modifiedEvent);
          } else {
            cb(modifiedEvent);
          }
        }
      };
      this._eventMap = this._eventMap || {};
      if (!this._eventMap[eventNameToWrap]) {
        this._eventMap[eventNameToWrap] = /* @__PURE__ */ new Map();
      }
      this._eventMap[eventNameToWrap].set(cb, wrappedCallback);
      return nativeAddEventListener.apply(this, [
        nativeEventName,
        wrappedCallback
      ]);
    };
    const nativeRemoveEventListener = proto.removeEventListener;
    proto.removeEventListener = function(nativeEventName, cb) {
      if (nativeEventName !== eventNameToWrap || !this._eventMap || !this._eventMap[eventNameToWrap]) {
        return nativeRemoveEventListener.apply(this, arguments);
      }
      if (!this._eventMap[eventNameToWrap].has(cb)) {
        return nativeRemoveEventListener.apply(this, arguments);
      }
      const unwrappedCb = this._eventMap[eventNameToWrap].get(cb);
      this._eventMap[eventNameToWrap].delete(cb);
      if (this._eventMap[eventNameToWrap].size === 0) {
        delete this._eventMap[eventNameToWrap];
      }
      if (Object.keys(this._eventMap).length === 0) {
        delete this._eventMap;
      }
      return nativeRemoveEventListener.apply(this, [
        nativeEventName,
        unwrappedCb
      ]);
    };
    Object.defineProperty(proto, "on" + eventNameToWrap, {
      get() {
        return this["_on" + eventNameToWrap];
      },
      set(cb) {
        if (this["_on" + eventNameToWrap]) {
          this.removeEventListener(
            eventNameToWrap,
            this["_on" + eventNameToWrap]
          );
          delete this["_on" + eventNameToWrap];
        }
        if (cb) {
          this.addEventListener(
            eventNameToWrap,
            this["_on" + eventNameToWrap] = cb
          );
        }
      },
      enumerable: true,
      configurable: true
    });
  }
  function disableLog(bool) {
    if (typeof bool !== "boolean") {
      return new Error("Argument type: " + typeof bool + ". Please use a boolean.");
    }
    logDisabled_ = bool;
    return bool ? "adapter.js logging disabled" : "adapter.js logging enabled";
  }
  function disableWarnings(bool) {
    if (typeof bool !== "boolean") {
      return new Error("Argument type: " + typeof bool + ". Please use a boolean.");
    }
    deprecationWarnings_ = !bool;
    return "adapter.js deprecation warnings " + (bool ? "disabled" : "enabled");
  }
  function log() {
    if (typeof window === "object") {
      if (logDisabled_) {
        return;
      }
      if (typeof console !== "undefined" && typeof console.log === "function") {
        console.log.apply(console, arguments);
      }
    }
  }
  function deprecated(oldMethod, newMethod) {
    if (!deprecationWarnings_) {
      return;
    }
    console.warn(oldMethod + " is deprecated, please use " + newMethod + " instead.");
  }
  function detectBrowser(window2) {
    const result = { browser: null, version: null };
    if (typeof window2 === "undefined" || !window2.navigator || !window2.navigator.userAgent) {
      result.browser = "Not a browser.";
      return result;
    }
    const { navigator: navigator2 } = window2;
    if (navigator2.userAgentData && navigator2.userAgentData.brands) {
      const chromium = navigator2.userAgentData.brands.find((brand) => {
        return brand.brand === "Chromium";
      });
      if (chromium) {
        const version = parseInt(chromium.version, 10);
        if (version >= 90) {
          return { browser: "chrome", version };
        }
      }
    }
    if (navigator2.mozGetUserMedia) {
      result.browser = "firefox";
      result.version = parseInt(extractVersion(
        navigator2.userAgent,
        /Firefox\/(\d+)\./,
        1
      ));
    } else if (navigator2.webkitGetUserMedia || window2.isSecureContext === false && window2.webkitRTCPeerConnection) {
      result.browser = "chrome";
      result.version = parseInt(extractVersion(
        navigator2.userAgent,
        /Chrom(e|ium)\/(\d+)\./,
        2
      )) || null;
    } else if (window2.RTCPeerConnection && navigator2.userAgent.match(/AppleWebKit\/(\d+)\./)) {
      result.browser = "safari";
      result.version = parseInt(extractVersion(
        navigator2.userAgent,
        /AppleWebKit\/(\d+)\./,
        1
      ));
      result.supportsUnifiedPlan = window2.RTCRtpTransceiver && "currentDirection" in window2.RTCRtpTransceiver.prototype;
      result._safariVersion = extractVersion(
        navigator2.userAgent,
        /Version\/(\d+(\.?\d+))/,
        1
      );
    } else {
      result.browser = "Not a supported browser.";
      return result;
    }
    return result;
  }
  function isObject(val) {
    return Object.prototype.toString.call(val) === "[object Object]";
  }
  function compactObject(data) {
    if (!isObject(data)) {
      return data;
    }
    return Object.keys(data).reduce(function(accumulator, key) {
      const isObj = isObject(data[key]);
      const value = isObj ? compactObject(data[key]) : data[key];
      const isEmptyObject = isObj && !Object.keys(value).length;
      if (value === void 0 || isEmptyObject) {
        return accumulator;
      }
      return Object.assign(accumulator, { [key]: value });
    }, {});
  }
  function walkStats(stats, base, resultSet) {
    if (!base || resultSet.has(base.id)) {
      return;
    }
    resultSet.set(base.id, base);
    Object.keys(base).forEach((name) => {
      if (name.endsWith("Id")) {
        walkStats(stats, stats.get(base[name]), resultSet);
      } else if (name.endsWith("Ids")) {
        base[name].forEach((id) => {
          walkStats(stats, stats.get(id), resultSet);
        });
      }
    });
  }
  function filterStats(result, track, outbound) {
    const streamStatsType = outbound ? "outbound-rtp" : "inbound-rtp";
    const filteredResult = /* @__PURE__ */ new Map();
    if (track === null) {
      return filteredResult;
    }
    const trackStats = [];
    result.forEach((value) => {
      if (value.type === "track" && value.trackIdentifier === track.id) {
        trackStats.push(value);
      }
    });
    trackStats.forEach((trackStat) => {
      result.forEach((stats) => {
        if (stats.type === streamStatsType && stats.trackId === trackStat.id) {
          walkStats(result, stats, filteredResult);
        }
      });
    });
    return filteredResult;
  }

  // node_modules/webrtc-adapter/src/js/chrome/chrome_shim.js
  var chrome_shim_exports = {};
  __export(chrome_shim_exports, {
    fixNegotiationNeeded: () => fixNegotiationNeeded,
    shimAddTrackRemoveTrack: () => shimAddTrackRemoveTrack,
    shimAddTrackRemoveTrackWithNative: () => shimAddTrackRemoveTrackWithNative,
    shimGetSendersWithDtmf: () => shimGetSendersWithDtmf,
    shimGetUserMedia: () => shimGetUserMedia,
    shimMediaStream: () => shimMediaStream,
    shimOnTrack: () => shimOnTrack,
    shimPeerConnection: () => shimPeerConnection,
    shimSenderReceiverGetStats: () => shimSenderReceiverGetStats
  });

  // node_modules/webrtc-adapter/src/js/chrome/getusermedia.js
  var logging = log;
  function shimGetUserMedia(window2, browserDetails) {
    if (browserDetails.version >= 64) {
      return;
    }
    const navigator2 = window2 && window2.navigator;
    if (!navigator2.mediaDevices) {
      return;
    }
    const constraintsToChrome_ = function(c) {
      if (typeof c !== "object" || c.mandatory || c.optional) {
        return c;
      }
      const cc = {};
      Object.keys(c).forEach((key) => {
        if (key === "require" || key === "advanced" || key === "mediaSource") {
          return;
        }
        const r = typeof c[key] === "object" ? c[key] : { ideal: c[key] };
        if (r.exact !== void 0 && typeof r.exact === "number") {
          r.min = r.max = r.exact;
        }
        const oldname_ = function(prefix, name) {
          if (prefix) {
            return prefix + name.charAt(0).toUpperCase() + name.slice(1);
          }
          return name === "deviceId" ? "sourceId" : name;
        };
        if (r.ideal !== void 0) {
          cc.optional = cc.optional || [];
          let oc = {};
          if (typeof r.ideal === "number") {
            oc[oldname_("min", key)] = r.ideal;
            cc.optional.push(oc);
            oc = {};
            oc[oldname_("max", key)] = r.ideal;
            cc.optional.push(oc);
          } else {
            oc[oldname_("", key)] = r.ideal;
            cc.optional.push(oc);
          }
        }
        if (r.exact !== void 0 && typeof r.exact !== "number") {
          cc.mandatory = cc.mandatory || {};
          cc.mandatory[oldname_("", key)] = r.exact;
        } else {
          ["min", "max"].forEach((mix) => {
            if (r[mix] !== void 0) {
              cc.mandatory = cc.mandatory || {};
              cc.mandatory[oldname_(mix, key)] = r[mix];
            }
          });
        }
      });
      if (c.advanced) {
        cc.optional = (cc.optional || []).concat(c.advanced);
      }
      return cc;
    };
    const shimConstraints_ = function(constraints, func) {
      if (browserDetails.version >= 61) {
        return func(constraints);
      }
      constraints = JSON.parse(JSON.stringify(constraints));
      if (constraints && typeof constraints.audio === "object") {
        const remap = function(obj, a, b) {
          if (a in obj && !(b in obj)) {
            obj[b] = obj[a];
            delete obj[a];
          }
        };
        constraints = JSON.parse(JSON.stringify(constraints));
        remap(constraints.audio, "autoGainControl", "googAutoGainControl");
        remap(constraints.audio, "noiseSuppression", "googNoiseSuppression");
        constraints.audio = constraintsToChrome_(constraints.audio);
      }
      if (constraints && typeof constraints.video === "object") {
        let face2 = constraints.video.facingMode;
        face2 = face2 && (typeof face2 === "object" ? face2 : { ideal: face2 });
        const getSupportedFacingModeLies = browserDetails.version < 66;
        if (face2 && (face2.exact === "user" || face2.exact === "environment" || face2.ideal === "user" || face2.ideal === "environment") && !(navigator2.mediaDevices.getSupportedConstraints && navigator2.mediaDevices.getSupportedConstraints().facingMode && !getSupportedFacingModeLies)) {
          delete constraints.video.facingMode;
          let matches;
          if (face2.exact === "environment" || face2.ideal === "environment") {
            matches = ["back", "rear"];
          } else if (face2.exact === "user" || face2.ideal === "user") {
            matches = ["front"];
          }
          if (matches) {
            return navigator2.mediaDevices.enumerateDevices().then((devices) => {
              devices = devices.filter((d) => d.kind === "videoinput");
              let dev = devices.find((d) => matches.some((match) => d.label.toLowerCase().includes(match)));
              if (!dev && devices.length && matches.includes("back")) {
                dev = devices[devices.length - 1];
              }
              if (dev) {
                constraints.video.deviceId = face2.exact ? { exact: dev.deviceId } : { ideal: dev.deviceId };
              }
              constraints.video = constraintsToChrome_(constraints.video);
              logging("chrome: " + JSON.stringify(constraints));
              return func(constraints);
            });
          }
        }
        constraints.video = constraintsToChrome_(constraints.video);
      }
      logging("chrome: " + JSON.stringify(constraints));
      return func(constraints);
    };
    const shimError_ = function(e) {
      if (browserDetails.version >= 64) {
        return e;
      }
      return {
        name: {
          PermissionDeniedError: "NotAllowedError",
          PermissionDismissedError: "NotAllowedError",
          InvalidStateError: "NotAllowedError",
          DevicesNotFoundError: "NotFoundError",
          ConstraintNotSatisfiedError: "OverconstrainedError",
          TrackStartError: "NotReadableError",
          MediaDeviceFailedDueToShutdown: "NotAllowedError",
          MediaDeviceKillSwitchOn: "NotAllowedError",
          TabCaptureError: "AbortError",
          ScreenCaptureError: "AbortError",
          DeviceCaptureError: "AbortError"
        }[e.name] || e.name,
        message: e.message,
        constraint: e.constraint || e.constraintName,
        toString() {
          return this.name + (this.message && ": ") + this.message;
        }
      };
    };
    const getUserMedia_ = function(constraints, onSuccess, onError) {
      shimConstraints_(constraints, (c) => {
        navigator2.webkitGetUserMedia(c, onSuccess, (e) => {
          if (onError) {
            onError(shimError_(e));
          }
        });
      });
    };
    navigator2.getUserMedia = getUserMedia_.bind(navigator2);
    if (navigator2.mediaDevices.getUserMedia) {
      const origGetUserMedia = navigator2.mediaDevices.getUserMedia.bind(navigator2.mediaDevices);
      navigator2.mediaDevices.getUserMedia = function(cs) {
        return shimConstraints_(cs, (c) => origGetUserMedia(c).then((stream) => {
          if (c.audio && !stream.getAudioTracks().length || c.video && !stream.getVideoTracks().length) {
            stream.getTracks().forEach((track) => {
              track.stop();
            });
            throw new DOMException("", "NotFoundError");
          }
          return stream;
        }, (e) => Promise.reject(shimError_(e))));
      };
    }
  }

  // node_modules/webrtc-adapter/src/js/chrome/chrome_shim.js
  function shimMediaStream(window2) {
    window2.MediaStream = window2.MediaStream || window2.webkitMediaStream;
  }
  function shimOnTrack(window2, browserDetails) {
    if (browserDetails.version > 102) {
      return;
    }
    if (typeof window2 === "object" && window2.RTCPeerConnection && !("ontrack" in window2.RTCPeerConnection.prototype)) {
      Object.defineProperty(window2.RTCPeerConnection.prototype, "ontrack", {
        get() {
          return this._ontrack;
        },
        set(f) {
          if (this._ontrack) {
            this.removeEventListener("track", this._ontrack);
          }
          this.addEventListener("track", this._ontrack = f);
        },
        enumerable: true,
        configurable: true
      });
      const origSetRemoteDescription = window2.RTCPeerConnection.prototype.setRemoteDescription;
      window2.RTCPeerConnection.prototype.setRemoteDescription = function setRemoteDescription() {
        if (!this._ontrackpoly) {
          this._ontrackpoly = (e) => {
            e.stream.addEventListener("addtrack", (te) => {
              let receiver;
              if (window2.RTCPeerConnection.prototype.getReceivers) {
                receiver = this.getReceivers().find((r) => r.track && r.track.id === te.track.id);
              } else {
                receiver = { track: te.track };
              }
              const event = new Event("track");
              event.track = te.track;
              event.receiver = receiver;
              event.transceiver = { receiver };
              event.streams = [e.stream];
              this.dispatchEvent(event);
            });
            e.stream.getTracks().forEach((track) => {
              let receiver;
              if (window2.RTCPeerConnection.prototype.getReceivers) {
                receiver = this.getReceivers().find((r) => r.track && r.track.id === track.id);
              } else {
                receiver = { track };
              }
              const event = new Event("track");
              event.track = track;
              event.receiver = receiver;
              event.transceiver = { receiver };
              event.streams = [e.stream];
              this.dispatchEvent(event);
            });
          };
          this.addEventListener("addstream", this._ontrackpoly);
        }
        return origSetRemoteDescription.apply(this, arguments);
      };
    } else {
      wrapPeerConnectionEvent(window2, "track", (e) => {
        if (!e.transceiver) {
          Object.defineProperty(
            e,
            "transceiver",
            { value: { receiver: e.receiver } }
          );
        }
        return e;
      });
    }
  }
  function shimGetSendersWithDtmf(window2) {
    if (typeof window2 === "object" && window2.RTCPeerConnection && !("getSenders" in window2.RTCPeerConnection.prototype) && "createDTMFSender" in window2.RTCPeerConnection.prototype) {
      const shimSenderWithDtmf = function(pc, track) {
        return {
          track,
          get dtmf() {
            if (this._dtmf === void 0) {
              if (track.kind === "audio") {
                this._dtmf = pc.createDTMFSender(track);
              } else {
                this._dtmf = null;
              }
            }
            return this._dtmf;
          },
          _pc: pc
        };
      };
      if (!window2.RTCPeerConnection.prototype.getSenders) {
        window2.RTCPeerConnection.prototype.getSenders = function getSenders() {
          this._senders = this._senders || [];
          return this._senders.slice();
        };
        const origAddTrack = window2.RTCPeerConnection.prototype.addTrack;
        window2.RTCPeerConnection.prototype.addTrack = function addTrack(track, stream) {
          let sender = origAddTrack.apply(this, arguments);
          if (!sender) {
            sender = shimSenderWithDtmf(this, track);
            this._senders.push(sender);
          }
          return sender;
        };
        const origRemoveTrack = window2.RTCPeerConnection.prototype.removeTrack;
        window2.RTCPeerConnection.prototype.removeTrack = function removeTrack(sender) {
          origRemoveTrack.apply(this, arguments);
          const idx = this._senders.indexOf(sender);
          if (idx !== -1) {
            this._senders.splice(idx, 1);
          }
        };
      }
      const origAddStream = window2.RTCPeerConnection.prototype.addStream;
      window2.RTCPeerConnection.prototype.addStream = function addStream(stream) {
        this._senders = this._senders || [];
        origAddStream.apply(this, [stream]);
        stream.getTracks().forEach((track) => {
          this._senders.push(shimSenderWithDtmf(this, track));
        });
      };
      const origRemoveStream = window2.RTCPeerConnection.prototype.removeStream;
      window2.RTCPeerConnection.prototype.removeStream = function removeStream(stream) {
        this._senders = this._senders || [];
        origRemoveStream.apply(this, [stream]);
        stream.getTracks().forEach((track) => {
          const sender = this._senders.find((s) => s.track === track);
          if (sender) {
            this._senders.splice(this._senders.indexOf(sender), 1);
          }
        });
      };
    } else if (typeof window2 === "object" && window2.RTCPeerConnection && "getSenders" in window2.RTCPeerConnection.prototype && "createDTMFSender" in window2.RTCPeerConnection.prototype && window2.RTCRtpSender && !("dtmf" in window2.RTCRtpSender.prototype)) {
      const origGetSenders = window2.RTCPeerConnection.prototype.getSenders;
      window2.RTCPeerConnection.prototype.getSenders = function getSenders() {
        const senders = origGetSenders.apply(this, []);
        senders.forEach((sender) => sender._pc = this);
        return senders;
      };
      Object.defineProperty(window2.RTCRtpSender.prototype, "dtmf", {
        get() {
          if (this._dtmf === void 0) {
            if (this.track.kind === "audio") {
              this._dtmf = this._pc.createDTMFSender(this.track);
            } else {
              this._dtmf = null;
            }
          }
          return this._dtmf;
        }
      });
    }
  }
  function shimSenderReceiverGetStats(window2, browserDetails) {
    if (browserDetails.version >= 67) {
      return;
    }
    if (!(typeof window2 === "object" && window2.RTCPeerConnection && window2.RTCRtpSender && window2.RTCRtpReceiver)) {
      return;
    }
    if (!("getStats" in window2.RTCRtpSender.prototype)) {
      const origGetSenders = window2.RTCPeerConnection.prototype.getSenders;
      if (origGetSenders) {
        window2.RTCPeerConnection.prototype.getSenders = function getSenders() {
          const senders = origGetSenders.apply(this, []);
          senders.forEach((sender) => sender._pc = this);
          return senders;
        };
      }
      const origAddTrack = window2.RTCPeerConnection.prototype.addTrack;
      if (origAddTrack) {
        window2.RTCPeerConnection.prototype.addTrack = function addTrack() {
          const sender = origAddTrack.apply(this, arguments);
          sender._pc = this;
          return sender;
        };
      }
      window2.RTCRtpSender.prototype.getStats = function getStats() {
        const sender = this;
        return this._pc.getStats().then((result) => (
          /* Note: this will include stats of all senders that
           *   send a track with the same id as sender.track as
           *   it is not possible to identify the RTCRtpSender.
           */
          filterStats(result, sender.track, true)
        ));
      };
    }
    if (!("getStats" in window2.RTCRtpReceiver.prototype)) {
      const origGetReceivers = window2.RTCPeerConnection.prototype.getReceivers;
      if (origGetReceivers) {
        window2.RTCPeerConnection.prototype.getReceivers = function getReceivers() {
          const receivers = origGetReceivers.apply(this, []);
          receivers.forEach((receiver) => receiver._pc = this);
          return receivers;
        };
      }
      wrapPeerConnectionEvent(window2, "track", (e) => {
        e.receiver._pc = e.srcElement;
        return e;
      });
      window2.RTCRtpReceiver.prototype.getStats = function getStats() {
        const receiver = this;
        return this._pc.getStats().then((result) => filterStats(result, receiver.track, false));
      };
    }
    if (!("getStats" in window2.RTCRtpSender.prototype && "getStats" in window2.RTCRtpReceiver.prototype)) {
      return;
    }
    const origGetStats = window2.RTCPeerConnection.prototype.getStats;
    window2.RTCPeerConnection.prototype.getStats = function getStats() {
      if (arguments.length > 0 && arguments[0] instanceof window2.MediaStreamTrack) {
        const track = arguments[0];
        let sender;
        let receiver;
        let err;
        this.getSenders().forEach((s) => {
          if (s.track === track) {
            if (sender) {
              err = true;
            } else {
              sender = s;
            }
          }
        });
        this.getReceivers().forEach((r) => {
          if (r.track === track) {
            if (receiver) {
              err = true;
            } else {
              receiver = r;
            }
          }
          return r.track === track;
        });
        if (err || sender && receiver) {
          return Promise.reject(new DOMException(
            "There are more than one sender or receiver for the track.",
            "InvalidAccessError"
          ));
        } else if (sender) {
          return sender.getStats();
        } else if (receiver) {
          return receiver.getStats();
        }
        return Promise.reject(new DOMException(
          "There is no sender or receiver for the track.",
          "InvalidAccessError"
        ));
      }
      return origGetStats.apply(this, arguments);
    };
  }
  function shimAddTrackRemoveTrackWithNative(window2) {
    window2.RTCPeerConnection.prototype.getLocalStreams = function getLocalStreams() {
      this._shimmedLocalStreams = this._shimmedLocalStreams || {};
      return Object.keys(this._shimmedLocalStreams).map((streamId) => this._shimmedLocalStreams[streamId][0]);
    };
    const origAddTrack = window2.RTCPeerConnection.prototype.addTrack;
    window2.RTCPeerConnection.prototype.addTrack = function addTrack(track, stream) {
      if (!stream) {
        return origAddTrack.apply(this, arguments);
      }
      this._shimmedLocalStreams = this._shimmedLocalStreams || {};
      const sender = origAddTrack.apply(this, arguments);
      if (!this._shimmedLocalStreams[stream.id]) {
        this._shimmedLocalStreams[stream.id] = [stream, sender];
      } else if (this._shimmedLocalStreams[stream.id].indexOf(sender) === -1) {
        this._shimmedLocalStreams[stream.id].push(sender);
      }
      return sender;
    };
    const origAddStream = window2.RTCPeerConnection.prototype.addStream;
    window2.RTCPeerConnection.prototype.addStream = function addStream(stream) {
      this._shimmedLocalStreams = this._shimmedLocalStreams || {};
      stream.getTracks().forEach((track) => {
        const alreadyExists = this.getSenders().find((s) => s.track === track);
        if (alreadyExists) {
          throw new DOMException(
            "Track already exists.",
            "InvalidAccessError"
          );
        }
      });
      const existingSenders = this.getSenders();
      origAddStream.apply(this, arguments);
      const newSenders = this.getSenders().filter((newSender) => existingSenders.indexOf(newSender) === -1);
      this._shimmedLocalStreams[stream.id] = [stream].concat(newSenders);
    };
    const origRemoveStream = window2.RTCPeerConnection.prototype.removeStream;
    window2.RTCPeerConnection.prototype.removeStream = function removeStream(stream) {
      this._shimmedLocalStreams = this._shimmedLocalStreams || {};
      delete this._shimmedLocalStreams[stream.id];
      return origRemoveStream.apply(this, arguments);
    };
    const origRemoveTrack = window2.RTCPeerConnection.prototype.removeTrack;
    window2.RTCPeerConnection.prototype.removeTrack = function removeTrack(sender) {
      this._shimmedLocalStreams = this._shimmedLocalStreams || {};
      if (sender) {
        Object.keys(this._shimmedLocalStreams).forEach((streamId) => {
          const idx = this._shimmedLocalStreams[streamId].indexOf(sender);
          if (idx !== -1) {
            this._shimmedLocalStreams[streamId].splice(idx, 1);
          }
          if (this._shimmedLocalStreams[streamId].length === 1) {
            delete this._shimmedLocalStreams[streamId];
          }
        });
      }
      return origRemoveTrack.apply(this, arguments);
    };
  }
  function shimAddTrackRemoveTrack(window2, browserDetails) {
    if (!window2.RTCPeerConnection) {
      return;
    }
    if (window2.RTCPeerConnection.prototype.addTrack && browserDetails.version >= 65) {
      return shimAddTrackRemoveTrackWithNative(window2);
    }
    const origGetLocalStreams = window2.RTCPeerConnection.prototype.getLocalStreams;
    window2.RTCPeerConnection.prototype.getLocalStreams = function getLocalStreams() {
      const nativeStreams = origGetLocalStreams.apply(this);
      this._reverseStreams = this._reverseStreams || {};
      return nativeStreams.map((stream) => this._reverseStreams[stream.id]);
    };
    const origAddStream = window2.RTCPeerConnection.prototype.addStream;
    window2.RTCPeerConnection.prototype.addStream = function addStream(stream) {
      this._streams = this._streams || {};
      this._reverseStreams = this._reverseStreams || {};
      stream.getTracks().forEach((track) => {
        const alreadyExists = this.getSenders().find((s) => s.track === track);
        if (alreadyExists) {
          throw new DOMException(
            "Track already exists.",
            "InvalidAccessError"
          );
        }
      });
      if (!this._reverseStreams[stream.id]) {
        const newStream = new window2.MediaStream(stream.getTracks());
        this._streams[stream.id] = newStream;
        this._reverseStreams[newStream.id] = stream;
        stream = newStream;
      }
      origAddStream.apply(this, [stream]);
    };
    const origRemoveStream = window2.RTCPeerConnection.prototype.removeStream;
    window2.RTCPeerConnection.prototype.removeStream = function removeStream(stream) {
      this._streams = this._streams || {};
      this._reverseStreams = this._reverseStreams || {};
      origRemoveStream.apply(this, [this._streams[stream.id] || stream]);
      delete this._reverseStreams[this._streams[stream.id] ? this._streams[stream.id].id : stream.id];
      delete this._streams[stream.id];
    };
    window2.RTCPeerConnection.prototype.addTrack = function addTrack(track, stream) {
      if (this.signalingState === "closed") {
        throw new DOMException(
          "The RTCPeerConnection's signalingState is 'closed'.",
          "InvalidStateError"
        );
      }
      const streams = [].slice.call(arguments, 1);
      if (streams.length !== 1 || !streams[0].getTracks().find((t) => t === track)) {
        throw new DOMException(
          "The adapter.js addTrack polyfill only supports a single  stream which is associated with the specified track.",
          "NotSupportedError"
        );
      }
      const alreadyExists = this.getSenders().find((s) => s.track === track);
      if (alreadyExists) {
        throw new DOMException(
          "Track already exists.",
          "InvalidAccessError"
        );
      }
      this._streams = this._streams || {};
      this._reverseStreams = this._reverseStreams || {};
      const oldStream = this._streams[stream.id];
      if (oldStream) {
        oldStream.addTrack(track);
        Promise.resolve().then(() => {
          this.dispatchEvent(new Event("negotiationneeded"));
        });
      } else {
        const newStream = new window2.MediaStream([track]);
        this._streams[stream.id] = newStream;
        this._reverseStreams[newStream.id] = stream;
        this.addStream(newStream);
      }
      return this.getSenders().find((s) => s.track === track);
    };
    function replaceInternalStreamId(pc, description) {
      let sdp2 = description.sdp;
      Object.keys(pc._reverseStreams || []).forEach((internalId) => {
        const externalStream = pc._reverseStreams[internalId];
        const internalStream = pc._streams[externalStream.id];
        sdp2 = sdp2.replace(
          new RegExp(internalStream.id, "g"),
          externalStream.id
        );
      });
      return new RTCSessionDescription({
        type: description.type,
        sdp: sdp2
      });
    }
    function replaceExternalStreamId(pc, description) {
      let sdp2 = description.sdp;
      Object.keys(pc._reverseStreams || []).forEach((internalId) => {
        const externalStream = pc._reverseStreams[internalId];
        const internalStream = pc._streams[externalStream.id];
        sdp2 = sdp2.replace(
          new RegExp(externalStream.id, "g"),
          internalStream.id
        );
      });
      return new RTCSessionDescription({
        type: description.type,
        sdp: sdp2
      });
    }
    ["createOffer", "createAnswer"].forEach(function(method) {
      const nativeMethod = window2.RTCPeerConnection.prototype[method];
      const methodObj = { [method]() {
        const args = arguments;
        const isLegacyCall = arguments.length && typeof arguments[0] === "function";
        if (isLegacyCall) {
          return nativeMethod.apply(this, [
            (description) => {
              const desc = replaceInternalStreamId(this, description);
              args[0].apply(null, [desc]);
            },
            (err) => {
              if (args[1]) {
                args[1].apply(null, err);
              }
            },
            arguments[2]
          ]);
        }
        return nativeMethod.apply(this, arguments).then((description) => replaceInternalStreamId(this, description));
      } };
      window2.RTCPeerConnection.prototype[method] = methodObj[method];
    });
    const origSetLocalDescription = window2.RTCPeerConnection.prototype.setLocalDescription;
    window2.RTCPeerConnection.prototype.setLocalDescription = function setLocalDescription() {
      if (!arguments.length || !arguments[0].type) {
        return origSetLocalDescription.apply(this, arguments);
      }
      arguments[0] = replaceExternalStreamId(this, arguments[0]);
      return origSetLocalDescription.apply(this, arguments);
    };
    const origLocalDescription = Object.getOwnPropertyDescriptor(
      window2.RTCPeerConnection.prototype,
      "localDescription"
    );
    Object.defineProperty(
      window2.RTCPeerConnection.prototype,
      "localDescription",
      {
        get() {
          const description = origLocalDescription.get.apply(this);
          if (description.type === "") {
            return description;
          }
          return replaceInternalStreamId(this, description);
        }
      }
    );
    window2.RTCPeerConnection.prototype.removeTrack = function removeTrack(sender) {
      if (this.signalingState === "closed") {
        throw new DOMException(
          "The RTCPeerConnection's signalingState is 'closed'.",
          "InvalidStateError"
        );
      }
      if (!sender._pc) {
        throw new DOMException("Argument 1 of RTCPeerConnection.removeTrack does not implement interface RTCRtpSender.", "TypeError");
      }
      const isLocal = sender._pc === this;
      if (!isLocal) {
        throw new DOMException(
          "Sender was not created by this connection.",
          "InvalidAccessError"
        );
      }
      this._streams = this._streams || {};
      let stream;
      Object.keys(this._streams).forEach((streamid) => {
        const hasTrack = this._streams[streamid].getTracks().find((track) => sender.track === track);
        if (hasTrack) {
          stream = this._streams[streamid];
        }
      });
      if (stream) {
        if (stream.getTracks().length === 1) {
          this.removeStream(this._reverseStreams[stream.id]);
        } else {
          stream.removeTrack(sender.track);
        }
        this.dispatchEvent(new Event("negotiationneeded"));
      }
    };
  }
  function shimPeerConnection(window2, browserDetails) {
    if (!window2.RTCPeerConnection && window2.webkitRTCPeerConnection) {
      window2.RTCPeerConnection = window2.webkitRTCPeerConnection;
    }
    if (!window2.RTCPeerConnection) {
      return;
    }
    if (browserDetails.version < 53) {
      ["setLocalDescription", "setRemoteDescription", "addIceCandidate"].forEach(function(method) {
        const nativeMethod = window2.RTCPeerConnection.prototype[method];
        const methodObj = { [method]() {
          arguments[0] = new (method === "addIceCandidate" ? window2.RTCIceCandidate : window2.RTCSessionDescription)(arguments[0]);
          return nativeMethod.apply(this, arguments);
        } };
        window2.RTCPeerConnection.prototype[method] = methodObj[method];
      });
    }
  }
  function fixNegotiationNeeded(window2, browserDetails) {
    if (browserDetails.version > 102) {
      return;
    }
    wrapPeerConnectionEvent(window2, "negotiationneeded", (e) => {
      const pc = e.target;
      if (browserDetails.version < 72 || pc.getConfiguration && pc.getConfiguration().sdpSemantics === "plan-b") {
        if (pc.signalingState !== "stable") {
          return;
        }
      }
      return e;
    });
  }

  // node_modules/webrtc-adapter/src/js/firefox/firefox_shim.js
  var firefox_shim_exports = {};
  __export(firefox_shim_exports, {
    shimAddTransceiver: () => shimAddTransceiver,
    shimCreateAnswer: () => shimCreateAnswer,
    shimCreateOffer: () => shimCreateOffer,
    shimGetDisplayMedia: () => shimGetDisplayMedia,
    shimGetParameters: () => shimGetParameters,
    shimGetStats: () => shimGetStats,
    shimGetUserMedia: () => shimGetUserMedia2,
    shimOnTrack: () => shimOnTrack2,
    shimPeerConnection: () => shimPeerConnection2,
    shimRTCDataChannel: () => shimRTCDataChannel,
    shimReceiverGetStats: () => shimReceiverGetStats,
    shimRemoveStream: () => shimRemoveStream,
    shimSenderGetStats: () => shimSenderGetStats
  });

  // node_modules/webrtc-adapter/src/js/firefox/getusermedia.js
  function shimGetUserMedia2(window2, browserDetails) {
    const navigator2 = window2 && window2.navigator;
    if (!navigator2.mediaDevices) {
      return;
    }
    const MediaStreamTrack = window2 && window2.MediaStreamTrack;
    navigator2.getUserMedia = function(constraints, onSuccess, onError) {
      deprecated(
        "navigator.getUserMedia",
        "navigator.mediaDevices.getUserMedia"
      );
      navigator2.mediaDevices.getUserMedia(constraints).then(onSuccess, onError);
    };
    if (!(browserDetails.version > 55 && "autoGainControl" in navigator2.mediaDevices.getSupportedConstraints())) {
      const remap = function(obj, a, b) {
        if (a in obj && !(b in obj)) {
          obj[b] = obj[a];
          delete obj[a];
        }
      };
      const nativeGetUserMedia = navigator2.mediaDevices.getUserMedia.bind(navigator2.mediaDevices);
      navigator2.mediaDevices.getUserMedia = function(c) {
        if (typeof c === "object" && typeof c.audio === "object") {
          c = JSON.parse(JSON.stringify(c));
          remap(c.audio, "autoGainControl", "mozAutoGainControl");
          remap(c.audio, "noiseSuppression", "mozNoiseSuppression");
        }
        return nativeGetUserMedia(c);
      };
      if (MediaStreamTrack && MediaStreamTrack.prototype.getSettings) {
        const nativeGetSettings = MediaStreamTrack.prototype.getSettings;
        MediaStreamTrack.prototype.getSettings = function() {
          const obj = nativeGetSettings.apply(this, arguments);
          remap(obj, "mozAutoGainControl", "autoGainControl");
          remap(obj, "mozNoiseSuppression", "noiseSuppression");
          return obj;
        };
      }
      if (MediaStreamTrack && MediaStreamTrack.prototype.applyConstraints) {
        const nativeApplyConstraints = MediaStreamTrack.prototype.applyConstraints;
        MediaStreamTrack.prototype.applyConstraints = function(c) {
          if (this.kind === "audio" && typeof c === "object") {
            c = JSON.parse(JSON.stringify(c));
            remap(c, "autoGainControl", "mozAutoGainControl");
            remap(c, "noiseSuppression", "mozNoiseSuppression");
          }
          return nativeApplyConstraints.apply(this, [c]);
        };
      }
    }
  }

  // node_modules/webrtc-adapter/src/js/firefox/getdisplaymedia.js
  function shimGetDisplayMedia(window2, preferredMediaSource) {
    if (!window2.navigator.mediaDevices) {
      return;
    }
    if (window2.navigator.mediaDevices && "getDisplayMedia" in window2.navigator.mediaDevices) {
      return;
    }
    window2.navigator.mediaDevices.getDisplayMedia = function getDisplayMedia(constraints) {
      if (!(constraints && constraints.video)) {
        const err = new DOMException("getDisplayMedia without video constraints is undefined");
        err.name = "NotFoundError";
        err.code = 8;
        return Promise.reject(err);
      }
      if (constraints.video === true) {
        constraints.video = { mediaSource: preferredMediaSource };
      } else {
        constraints.video.mediaSource = preferredMediaSource;
      }
      return window2.navigator.mediaDevices.getUserMedia(constraints);
    };
  }

  // node_modules/webrtc-adapter/src/js/firefox/firefox_shim.js
  function shimOnTrack2(window2) {
    if (typeof window2 === "object" && window2.RTCTrackEvent && "receiver" in window2.RTCTrackEvent.prototype && !("transceiver" in window2.RTCTrackEvent.prototype)) {
      Object.defineProperty(window2.RTCTrackEvent.prototype, "transceiver", {
        get() {
          return { receiver: this.receiver };
        }
      });
    }
  }
  function shimPeerConnection2(window2, browserDetails) {
    if (typeof window2 !== "object" || !(window2.RTCPeerConnection || window2.mozRTCPeerConnection)) {
      return;
    }
    if (!window2.RTCPeerConnection && window2.mozRTCPeerConnection) {
      window2.RTCPeerConnection = window2.mozRTCPeerConnection;
    }
    if (browserDetails.version < 53) {
      ["setLocalDescription", "setRemoteDescription", "addIceCandidate"].forEach(function(method) {
        const nativeMethod = window2.RTCPeerConnection.prototype[method];
        const methodObj = { [method]() {
          arguments[0] = new (method === "addIceCandidate" ? window2.RTCIceCandidate : window2.RTCSessionDescription)(arguments[0]);
          return nativeMethod.apply(this, arguments);
        } };
        window2.RTCPeerConnection.prototype[method] = methodObj[method];
      });
    }
  }
  function shimGetStats(window2, browserDetails) {
    if (typeof window2 !== "object" || !(window2.RTCPeerConnection || window2.mozRTCPeerConnection)) {
      return;
    }
    if (browserDetails.version >= 151) {
      return;
    }
    const modernStatsTypes = {
      inboundrtp: "inbound-rtp",
      outboundrtp: "outbound-rtp",
      candidatepair: "candidate-pair",
      localcandidate: "local-candidate",
      remotecandidate: "remote-candidate"
    };
    const nativeGetStats = window2.RTCPeerConnection.prototype.getStats;
    window2.RTCPeerConnection.prototype.getStats = function getStats() {
      const [selector, onSucc, onErr] = arguments;
      if (this.signalingState === "closed") {
        return Promise.resolve(/* @__PURE__ */ new Map());
      }
      return nativeGetStats.apply(this, [selector || null]).then((stats) => {
        if (browserDetails.version < 53 && !onSucc) {
          try {
            stats.forEach((stat) => {
              stat.type = modernStatsTypes[stat.type] || stat.type;
            });
          } catch (e) {
            if (e.name !== "TypeError") {
              throw e;
            }
            stats.forEach((stat, i) => {
              stats.set(i, Object.assign({}, stat, {
                type: modernStatsTypes[stat.type] || stat.type
              }));
            });
          }
        }
        return stats;
      }).then(onSucc, onErr);
    };
  }
  function shimSenderGetStats(window2) {
    if (!(typeof window2 === "object" && window2.RTCPeerConnection && window2.RTCRtpSender)) {
      return;
    }
    if (window2.RTCRtpSender && "getStats" in window2.RTCRtpSender.prototype) {
      return;
    }
    const origGetSenders = window2.RTCPeerConnection.prototype.getSenders;
    if (origGetSenders) {
      window2.RTCPeerConnection.prototype.getSenders = function getSenders() {
        const senders = origGetSenders.apply(this, []);
        senders.forEach((sender) => sender._pc = this);
        return senders;
      };
    }
    const origAddTrack = window2.RTCPeerConnection.prototype.addTrack;
    if (origAddTrack) {
      window2.RTCPeerConnection.prototype.addTrack = function addTrack() {
        const sender = origAddTrack.apply(this, arguments);
        sender._pc = this;
        return sender;
      };
    }
    window2.RTCRtpSender.prototype.getStats = function getStats() {
      return this.track ? this._pc.getStats(this.track) : Promise.resolve(/* @__PURE__ */ new Map());
    };
  }
  function shimReceiverGetStats(window2) {
    if (!(typeof window2 === "object" && window2.RTCPeerConnection && window2.RTCRtpSender)) {
      return;
    }
    if (window2.RTCRtpSender && "getStats" in window2.RTCRtpReceiver.prototype) {
      return;
    }
    const origGetReceivers = window2.RTCPeerConnection.prototype.getReceivers;
    if (origGetReceivers) {
      window2.RTCPeerConnection.prototype.getReceivers = function getReceivers() {
        const receivers = origGetReceivers.apply(this, []);
        receivers.forEach((receiver) => receiver._pc = this);
        return receivers;
      };
    }
    wrapPeerConnectionEvent(window2, "track", (e) => {
      e.receiver._pc = e.srcElement;
      return e;
    });
    window2.RTCRtpReceiver.prototype.getStats = function getStats() {
      return this._pc.getStats(this.track);
    };
  }
  function shimRemoveStream(window2) {
    if (!window2.RTCPeerConnection || "removeStream" in window2.RTCPeerConnection.prototype) {
      return;
    }
    window2.RTCPeerConnection.prototype.removeStream = function removeStream(stream) {
      deprecated("removeStream", "removeTrack");
      this.getSenders().forEach((sender) => {
        if (sender.track && stream.getTracks().includes(sender.track)) {
          this.removeTrack(sender);
        }
      });
    };
  }
  function shimRTCDataChannel(window2) {
    if (window2.DataChannel && !window2.RTCDataChannel) {
      window2.RTCDataChannel = window2.DataChannel;
    }
  }
  function shimAddTransceiver(window2, browserDetails) {
    if (!(typeof window2 === "object" && window2.RTCPeerConnection)) {
      return;
    }
    if (browserDetails.version >= 110) {
      return;
    }
    const origAddTransceiver = window2.RTCPeerConnection.prototype.addTransceiver;
    if (origAddTransceiver) {
      window2.RTCPeerConnection.prototype.addTransceiver = function addTransceiver() {
        this.setParametersPromises = [];
        let sendEncodings = arguments[1] && arguments[1].sendEncodings;
        if (sendEncodings === void 0) {
          sendEncodings = [];
        }
        sendEncodings = [...sendEncodings];
        const shouldPerformCheck = sendEncodings.length > 0;
        if (shouldPerformCheck) {
          sendEncodings.forEach((encodingParam) => {
            if ("rid" in encodingParam) {
              const ridRegex = /^[a-z0-9]{0,16}$/i;
              if (!ridRegex.test(encodingParam.rid)) {
                throw new TypeError("Invalid RID value provided.");
              }
            }
            if ("scaleResolutionDownBy" in encodingParam) {
              if (!(parseFloat(encodingParam.scaleResolutionDownBy) >= 1)) {
                throw new RangeError("scale_resolution_down_by must be >= 1.0");
              }
            }
            if ("maxFramerate" in encodingParam) {
              if (!(parseFloat(encodingParam.maxFramerate) >= 0)) {
                throw new RangeError("max_framerate must be >= 0.0");
              }
            }
          });
        }
        const transceiver = origAddTransceiver.apply(this, arguments);
        if (shouldPerformCheck) {
          const { sender } = transceiver;
          const params = sender.getParameters();
          if (!("encodings" in params) || // Avoid being fooled by patched getParameters() below.
          params.encodings.length === 1 && Object.keys(params.encodings[0]).length === 0) {
            params.encodings = sendEncodings;
            sender.sendEncodings = sendEncodings;
            this.setParametersPromises.push(
              sender.setParameters(params).then(() => {
                delete sender.sendEncodings;
              }).catch(() => {
                delete sender.sendEncodings;
              })
            );
          }
        }
        return transceiver;
      };
    }
  }
  function shimGetParameters(window2, browserDetails) {
    if (!(typeof window2 === "object" && window2.RTCRtpSender)) {
      return;
    }
    if (browserDetails.version >= 110) {
      return;
    }
    const origGetParameters = window2.RTCRtpSender.prototype.getParameters;
    if (origGetParameters) {
      window2.RTCRtpSender.prototype.getParameters = function getParameters() {
        const params = origGetParameters.apply(this, arguments);
        if (!("encodings" in params)) {
          params.encodings = [].concat(this.sendEncodings || [{}]);
        }
        return params;
      };
    }
  }
  function shimCreateOffer(window2, browserDetails) {
    if (!(typeof window2 === "object" && window2.RTCPeerConnection)) {
      return;
    }
    if (browserDetails.version >= 110) {
      return;
    }
    const origCreateOffer = window2.RTCPeerConnection.prototype.createOffer;
    window2.RTCPeerConnection.prototype.createOffer = function createOffer() {
      if (this.setParametersPromises && this.setParametersPromises.length) {
        return Promise.all(this.setParametersPromises).then(() => {
          return origCreateOffer.apply(this, arguments);
        }).finally(() => {
          this.setParametersPromises = [];
        });
      }
      return origCreateOffer.apply(this, arguments);
    };
  }
  function shimCreateAnswer(window2, browserDetails) {
    if (!(typeof window2 === "object" && window2.RTCPeerConnection)) {
      return;
    }
    if (browserDetails.version >= 110) {
      return;
    }
    const origCreateAnswer = window2.RTCPeerConnection.prototype.createAnswer;
    window2.RTCPeerConnection.prototype.createAnswer = function createAnswer() {
      if (this.setParametersPromises && this.setParametersPromises.length) {
        return Promise.all(this.setParametersPromises).then(() => {
          return origCreateAnswer.apply(this, arguments);
        }).finally(() => {
          this.setParametersPromises = [];
        });
      }
      return origCreateAnswer.apply(this, arguments);
    };
  }

  // node_modules/webrtc-adapter/src/js/safari/safari_shim.js
  var safari_shim_exports = {};
  __export(safari_shim_exports, {
    shimAudioContext: () => shimAudioContext,
    shimCallbacksAPI: () => shimCallbacksAPI,
    shimConstraints: () => shimConstraints,
    shimCreateOfferLegacy: () => shimCreateOfferLegacy,
    shimGetUserMedia: () => shimGetUserMedia3,
    shimLocalStreamsAPI: () => shimLocalStreamsAPI,
    shimRTCIceServerUrls: () => shimRTCIceServerUrls,
    shimRemoteStreamsAPI: () => shimRemoteStreamsAPI,
    shimTrackEventTransceiver: () => shimTrackEventTransceiver
  });
  function shimLocalStreamsAPI(window2) {
    if (typeof window2 !== "object" || !window2.RTCPeerConnection) {
      return;
    }
    if (!("getLocalStreams" in window2.RTCPeerConnection.prototype)) {
      window2.RTCPeerConnection.prototype.getLocalStreams = function getLocalStreams() {
        if (!this._localStreams) {
          this._localStreams = [];
        }
        return this._localStreams;
      };
    }
    if (!("addStream" in window2.RTCPeerConnection.prototype)) {
      const _addTrack = window2.RTCPeerConnection.prototype.addTrack;
      window2.RTCPeerConnection.prototype.addStream = function addStream(stream) {
        if (!this._localStreams) {
          this._localStreams = [];
        }
        if (!this._localStreams.includes(stream)) {
          this._localStreams.push(stream);
        }
        stream.getAudioTracks().forEach((track) => _addTrack.call(
          this,
          track,
          stream
        ));
        stream.getVideoTracks().forEach((track) => _addTrack.call(
          this,
          track,
          stream
        ));
      };
      window2.RTCPeerConnection.prototype.addTrack = function addTrack(track, ...streams) {
        if (streams) {
          streams.forEach((stream) => {
            if (!this._localStreams) {
              this._localStreams = [stream];
            } else if (!this._localStreams.includes(stream)) {
              this._localStreams.push(stream);
            }
          });
        }
        return _addTrack.apply(this, arguments);
      };
    }
    if (!("removeStream" in window2.RTCPeerConnection.prototype)) {
      window2.RTCPeerConnection.prototype.removeStream = function removeStream(stream) {
        if (!this._localStreams) {
          this._localStreams = [];
        }
        const index = this._localStreams.indexOf(stream);
        if (index === -1) {
          return;
        }
        this._localStreams.splice(index, 1);
        const tracks = stream.getTracks();
        this.getSenders().forEach((sender) => {
          if (tracks.includes(sender.track)) {
            this.removeTrack(sender);
          }
        });
      };
    }
  }
  function shimRemoteStreamsAPI(window2) {
    if (typeof window2 !== "object" || !window2.RTCPeerConnection) {
      return;
    }
    if (!("getRemoteStreams" in window2.RTCPeerConnection.prototype)) {
      window2.RTCPeerConnection.prototype.getRemoteStreams = function getRemoteStreams() {
        return this._remoteStreams ? this._remoteStreams : [];
      };
    }
    if (!("onaddstream" in window2.RTCPeerConnection.prototype)) {
      Object.defineProperty(window2.RTCPeerConnection.prototype, "onaddstream", {
        get() {
          return this._onaddstream;
        },
        set(f) {
          if (this._onaddstream) {
            this.removeEventListener("addstream", this._onaddstream);
            this.removeEventListener("track", this._onaddstreampoly);
          }
          this.addEventListener("addstream", this._onaddstream = f);
          this.addEventListener("track", this._onaddstreampoly = (e) => {
            e.streams.forEach((stream) => {
              if (!this._remoteStreams) {
                this._remoteStreams = [];
              }
              if (this._remoteStreams.includes(stream)) {
                return;
              }
              this._remoteStreams.push(stream);
              const event = new Event("addstream");
              event.stream = stream;
              this.dispatchEvent(event);
            });
          });
        }
      });
      const origSetRemoteDescription = window2.RTCPeerConnection.prototype.setRemoteDescription;
      window2.RTCPeerConnection.prototype.setRemoteDescription = function setRemoteDescription() {
        const pc = this;
        if (!this._onaddstreampoly) {
          this.addEventListener("track", this._onaddstreampoly = function(e) {
            e.streams.forEach((stream) => {
              if (!pc._remoteStreams) {
                pc._remoteStreams = [];
              }
              if (pc._remoteStreams.indexOf(stream) >= 0) {
                return;
              }
              pc._remoteStreams.push(stream);
              const event = new Event("addstream");
              event.stream = stream;
              pc.dispatchEvent(event);
            });
          });
        }
        return origSetRemoteDescription.apply(pc, arguments);
      };
    }
  }
  function shimCallbacksAPI(window2) {
    if (typeof window2 !== "object" || !window2.RTCPeerConnection) {
      return;
    }
    const prototype = window2.RTCPeerConnection.prototype;
    const origCreateOffer = prototype.createOffer;
    const origCreateAnswer = prototype.createAnswer;
    const setLocalDescription = prototype.setLocalDescription;
    const setRemoteDescription = prototype.setRemoteDescription;
    const addIceCandidate = prototype.addIceCandidate;
    prototype.createOffer = function createOffer(successCallback, failureCallback) {
      const options = arguments.length >= 2 ? arguments[2] : arguments[0];
      const promise = origCreateOffer.apply(this, [options]);
      if (!failureCallback) {
        return promise;
      }
      promise.then(successCallback, failureCallback);
      return Promise.resolve();
    };
    prototype.createAnswer = function createAnswer(successCallback, failureCallback) {
      const options = arguments.length >= 2 ? arguments[2] : arguments[0];
      const promise = origCreateAnswer.apply(this, [options]);
      if (!failureCallback) {
        return promise;
      }
      promise.then(successCallback, failureCallback);
      return Promise.resolve();
    };
    let withCallback = function(description, successCallback, failureCallback) {
      const promise = setLocalDescription.apply(this, [description]);
      if (!failureCallback) {
        return promise;
      }
      promise.then(successCallback, failureCallback);
      return Promise.resolve();
    };
    prototype.setLocalDescription = withCallback;
    withCallback = function(description, successCallback, failureCallback) {
      const promise = setRemoteDescription.apply(this, [description]);
      if (!failureCallback) {
        return promise;
      }
      promise.then(successCallback, failureCallback);
      return Promise.resolve();
    };
    prototype.setRemoteDescription = withCallback;
    withCallback = function(candidate, successCallback, failureCallback) {
      const promise = addIceCandidate.apply(this, [candidate]);
      if (!failureCallback) {
        return promise;
      }
      promise.then(successCallback, failureCallback);
      return Promise.resolve();
    };
    prototype.addIceCandidate = withCallback;
  }
  function shimGetUserMedia3(window2) {
    const navigator2 = window2 && window2.navigator;
    if (navigator2.mediaDevices && navigator2.mediaDevices.getUserMedia) {
      const mediaDevices = navigator2.mediaDevices;
      const _getUserMedia = mediaDevices.getUserMedia.bind(mediaDevices);
      navigator2.mediaDevices.getUserMedia = (constraints) => {
        return _getUserMedia(shimConstraints(constraints));
      };
    }
    if (!navigator2.getUserMedia && navigator2.mediaDevices && navigator2.mediaDevices.getUserMedia) {
      navigator2.getUserMedia = function getUserMedia(constraints, cb, errcb) {
        navigator2.mediaDevices.getUserMedia(constraints).then(cb, errcb);
      }.bind(navigator2);
    }
  }
  function shimConstraints(constraints) {
    if (constraints && constraints.video !== void 0) {
      return Object.assign(
        {},
        constraints,
        { video: compactObject(constraints.video) }
      );
    }
    return constraints;
  }
  function shimRTCIceServerUrls(window2) {
    if (!window2.RTCPeerConnection) {
      return;
    }
    const OrigPeerConnection = window2.RTCPeerConnection;
    window2.RTCPeerConnection = function RTCPeerConnection2(pcConfig, pcConstraints) {
      if (pcConfig && pcConfig.iceServers) {
        const newIceServers = [];
        for (let i = 0; i < pcConfig.iceServers.length; i++) {
          let server = pcConfig.iceServers[i];
          if (server.urls === void 0 && server.url) {
            deprecated("RTCIceServer.url", "RTCIceServer.urls");
            server = JSON.parse(JSON.stringify(server));
            server.urls = server.url;
            delete server.url;
            newIceServers.push(server);
          } else {
            newIceServers.push(pcConfig.iceServers[i]);
          }
        }
        pcConfig.iceServers = newIceServers;
      }
      return new OrigPeerConnection(pcConfig, pcConstraints);
    };
    window2.RTCPeerConnection.prototype = OrigPeerConnection.prototype;
    if ("generateCertificate" in OrigPeerConnection) {
      Object.defineProperty(window2.RTCPeerConnection, "generateCertificate", {
        get() {
          return OrigPeerConnection.generateCertificate;
        }
      });
    }
  }
  function shimTrackEventTransceiver(window2) {
    if (typeof window2 === "object" && window2.RTCTrackEvent && "receiver" in window2.RTCTrackEvent.prototype && !("transceiver" in window2.RTCTrackEvent.prototype)) {
      Object.defineProperty(window2.RTCTrackEvent.prototype, "transceiver", {
        get() {
          return { receiver: this.receiver };
        }
      });
    }
  }
  function shimCreateOfferLegacy(window2) {
    const origCreateOffer = window2.RTCPeerConnection.prototype.createOffer;
    window2.RTCPeerConnection.prototype.createOffer = function createOffer(offerOptions) {
      if (offerOptions) {
        if (typeof offerOptions.offerToReceiveAudio !== "undefined") {
          offerOptions.offerToReceiveAudio = !!offerOptions.offerToReceiveAudio;
        }
        const audioTransceiver = this.getTransceivers().find((transceiver) => transceiver.receiver.track.kind === "audio");
        if (offerOptions.offerToReceiveAudio === false && audioTransceiver) {
          if (audioTransceiver.direction === "sendrecv") {
            if (audioTransceiver.setDirection) {
              audioTransceiver.setDirection("sendonly");
            } else {
              audioTransceiver.direction = "sendonly";
            }
          } else if (audioTransceiver.direction === "recvonly") {
            if (audioTransceiver.setDirection) {
              audioTransceiver.setDirection("inactive");
            } else {
              audioTransceiver.direction = "inactive";
            }
          }
        } else if (offerOptions.offerToReceiveAudio === true && !audioTransceiver) {
          this.addTransceiver("audio", { direction: "recvonly" });
        }
        if (typeof offerOptions.offerToReceiveVideo !== "undefined") {
          offerOptions.offerToReceiveVideo = !!offerOptions.offerToReceiveVideo;
        }
        const videoTransceiver = this.getTransceivers().find((transceiver) => transceiver.receiver.track.kind === "video");
        if (offerOptions.offerToReceiveVideo === false && videoTransceiver) {
          if (videoTransceiver.direction === "sendrecv") {
            if (videoTransceiver.setDirection) {
              videoTransceiver.setDirection("sendonly");
            } else {
              videoTransceiver.direction = "sendonly";
            }
          } else if (videoTransceiver.direction === "recvonly") {
            if (videoTransceiver.setDirection) {
              videoTransceiver.setDirection("inactive");
            } else {
              videoTransceiver.direction = "inactive";
            }
          }
        } else if (offerOptions.offerToReceiveVideo === true && !videoTransceiver) {
          this.addTransceiver("video", { direction: "recvonly" });
        }
      }
      return origCreateOffer.apply(this, arguments);
    };
  }
  function shimAudioContext(window2) {
    if (typeof window2 !== "object" || window2.AudioContext) {
      return;
    }
    window2.AudioContext = window2.webkitAudioContext;
  }

  // node_modules/webrtc-adapter/src/js/common_shim.js
  var common_shim_exports = {};
  __export(common_shim_exports, {
    removeExtmapAllowMixed: () => removeExtmapAllowMixed,
    shimAddIceCandidateNullOrEmpty: () => shimAddIceCandidateNullOrEmpty,
    shimConnectionState: () => shimConnectionState,
    shimMaxMessageSize: () => shimMaxMessageSize,
    shimParameterlessSetLocalDescription: () => shimParameterlessSetLocalDescription,
    shimRTCIceCandidate: () => shimRTCIceCandidate,
    shimRTCIceCandidateRelayProtocol: () => shimRTCIceCandidateRelayProtocol,
    shimSendThrowTypeError: () => shimSendThrowTypeError
  });
  var import_sdp = __toESM(require_sdp());
  function shimRTCIceCandidate(window2) {
    if (!window2.RTCIceCandidate || window2.RTCIceCandidate && "foundation" in window2.RTCIceCandidate.prototype) {
      return;
    }
    const NativeRTCIceCandidate = window2.RTCIceCandidate;
    window2.RTCIceCandidate = function RTCIceCandidate(args) {
      if (typeof args === "object" && args.candidate && args.candidate.indexOf("a=") === 0) {
        args = JSON.parse(JSON.stringify(args));
        args.candidate = args.candidate.substring(2);
      }
      if (args.candidate && args.candidate.length) {
        const nativeCandidate = new NativeRTCIceCandidate(args);
        const parsedCandidate = import_sdp.default.parseCandidate(args.candidate);
        for (const key in parsedCandidate) {
          if (!(key in nativeCandidate)) {
            Object.defineProperty(
              nativeCandidate,
              key,
              { value: parsedCandidate[key] }
            );
          }
        }
        nativeCandidate.toJSON = function toJSON() {
          return {
            candidate: nativeCandidate.candidate,
            sdpMid: nativeCandidate.sdpMid,
            sdpMLineIndex: nativeCandidate.sdpMLineIndex,
            usernameFragment: nativeCandidate.usernameFragment
          };
        };
        return nativeCandidate;
      }
      return new NativeRTCIceCandidate(args);
    };
    window2.RTCIceCandidate.prototype = NativeRTCIceCandidate.prototype;
    wrapPeerConnectionEvent(window2, "icecandidate", (e) => {
      if (e.candidate) {
        Object.defineProperty(e, "candidate", {
          value: new window2.RTCIceCandidate(e.candidate),
          writable: "false"
        });
      }
      return e;
    });
  }
  function shimRTCIceCandidateRelayProtocol(window2) {
    if (!window2.RTCIceCandidate || window2.RTCIceCandidate && "relayProtocol" in window2.RTCIceCandidate.prototype) {
      return;
    }
    wrapPeerConnectionEvent(window2, "icecandidate", (e) => {
      if (e.candidate) {
        const parsedCandidate = import_sdp.default.parseCandidate(e.candidate.candidate);
        if (parsedCandidate.type === "relay") {
          e.candidate.relayProtocol = {
            0: "tls",
            1: "tcp",
            2: "udp"
          }[parsedCandidate.priority >> 24];
        }
      }
      return e;
    });
  }
  function shimMaxMessageSize(window2, browserDetails) {
    if (!window2.RTCPeerConnection) {
      return;
    }
    if (browserDetails.browser === "chrome" && browserDetails.version > 102) {
      return;
    }
    if (browserDetails.browser === "firefox" && browserDetails.version >= 113) {
      return;
    }
    if (!("sctp" in window2.RTCPeerConnection.prototype)) {
      Object.defineProperty(window2.RTCPeerConnection.prototype, "sctp", {
        get() {
          return typeof this._sctp === "undefined" ? null : this._sctp;
        }
      });
    }
    const sctpInDescription = function(description) {
      if (!description || !description.sdp) {
        return false;
      }
      const sections = import_sdp.default.splitSections(description.sdp);
      sections.shift();
      return sections.some((mediaSection) => {
        const mLine = import_sdp.default.parseMLine(mediaSection);
        return mLine && mLine.kind === "application" && mLine.protocol.indexOf("SCTP") !== -1;
      });
    };
    const getRemoteFirefoxVersion = function(description) {
      const match = description.sdp.match(/mozilla...THIS_IS_SDPARTA-(\d+)/);
      if (match === null || match.length < 2) {
        return -1;
      }
      const version = parseInt(match[1], 10);
      return version !== version ? -1 : version;
    };
    const getCanSendMaxMessageSize = function(remoteIsFirefox) {
      let canSendMaxMessageSize = 65536;
      if (browserDetails.browser === "firefox") {
        if (browserDetails.version < 57) {
          if (remoteIsFirefox === -1) {
            canSendMaxMessageSize = 16384;
          } else {
            canSendMaxMessageSize = 2147483637;
          }
        } else if (browserDetails.version < 60) {
          canSendMaxMessageSize = browserDetails.version === 57 ? 65535 : 65536;
        } else {
          canSendMaxMessageSize = 2147483637;
        }
      }
      return canSendMaxMessageSize;
    };
    const getMaxMessageSize = function(description, remoteIsFirefox) {
      let maxMessageSize = 65536;
      if (browserDetails.browser === "firefox" && browserDetails.version === 57) {
        maxMessageSize = 65535;
      }
      const match = import_sdp.default.matchPrefix(
        description.sdp,
        "a=max-message-size:"
      );
      if (match.length > 0) {
        maxMessageSize = parseInt(match[0].substring(19), 10);
      } else if (browserDetails.browser === "firefox" && remoteIsFirefox !== -1) {
        maxMessageSize = 2147483637;
      }
      return maxMessageSize;
    };
    const origSetRemoteDescription = window2.RTCPeerConnection.prototype.setRemoteDescription;
    window2.RTCPeerConnection.prototype.setRemoteDescription = function setRemoteDescription() {
      this._sctp = null;
      if (browserDetails.browser === "chrome" && browserDetails.version >= 76) {
        const { sdpSemantics } = this.getConfiguration();
        if (sdpSemantics === "plan-b") {
          Object.defineProperty(this, "sctp", {
            get() {
              return typeof this._sctp === "undefined" ? null : this._sctp;
            },
            enumerable: true,
            configurable: true
          });
        }
      }
      if (sctpInDescription(arguments[0])) {
        const isFirefox = getRemoteFirefoxVersion(arguments[0]);
        const canSendMMS = getCanSendMaxMessageSize(isFirefox);
        const remoteMMS = getMaxMessageSize(arguments[0], isFirefox);
        let maxMessageSize;
        if (canSendMMS === 0 && remoteMMS === 0) {
          maxMessageSize = Number.POSITIVE_INFINITY;
        } else if (canSendMMS === 0 || remoteMMS === 0) {
          maxMessageSize = Math.max(canSendMMS, remoteMMS);
        } else {
          maxMessageSize = Math.min(canSendMMS, remoteMMS);
        }
        const sctp = {};
        Object.defineProperty(sctp, "maxMessageSize", {
          get() {
            return maxMessageSize;
          }
        });
        this._sctp = sctp;
      }
      return origSetRemoteDescription.apply(this, arguments);
    };
  }
  function shimSendThrowTypeError(window2, browserDetails) {
    if (!(window2.RTCPeerConnection && "createDataChannel" in window2.RTCPeerConnection.prototype)) {
      return;
    }
    if (browserDetails.browser === "chrome" && browserDetails.version >= 149) {
      return;
    }
    if (browserDetails.browser === "firefox" && browserDetails.version > 60) {
      return;
    }
    function wrapDcSend(dc, pc) {
      const origDataChannelSend = dc.send;
      dc.send = function send() {
        const data = arguments[0];
        const length = data.length || data.size || data.byteLength;
        if (dc.readyState === "open" && pc.sctp && length > pc.sctp.maxMessageSize) {
          throw new TypeError("Message too large (can send a maximum of " + pc.sctp.maxMessageSize + " bytes)");
        }
        return origDataChannelSend.apply(dc, arguments);
      };
    }
    const origCreateDataChannel = window2.RTCPeerConnection.prototype.createDataChannel;
    window2.RTCPeerConnection.prototype.createDataChannel = function createDataChannel() {
      const dataChannel = origCreateDataChannel.apply(this, arguments);
      wrapDcSend(dataChannel, this);
      return dataChannel;
    };
    wrapPeerConnectionEvent(window2, "datachannel", (e) => {
      wrapDcSend(e.channel, e.target);
      return e;
    });
  }
  function shimConnectionState(window2) {
    if (!window2.RTCPeerConnection || "connectionState" in window2.RTCPeerConnection.prototype) {
      return;
    }
    const proto = window2.RTCPeerConnection.prototype;
    Object.defineProperty(proto, "connectionState", {
      get() {
        return {
          completed: "connected",
          checking: "connecting"
        }[this.iceConnectionState] || this.iceConnectionState;
      },
      enumerable: true,
      configurable: true
    });
    Object.defineProperty(proto, "onconnectionstatechange", {
      get() {
        return this._onconnectionstatechange || null;
      },
      set(cb) {
        if (this._onconnectionstatechange) {
          this.removeEventListener(
            "connectionstatechange",
            this._onconnectionstatechange
          );
          delete this._onconnectionstatechange;
        }
        if (cb) {
          this.addEventListener(
            "connectionstatechange",
            this._onconnectionstatechange = cb
          );
        }
      },
      enumerable: true,
      configurable: true
    });
    ["setLocalDescription", "setRemoteDescription"].forEach((method) => {
      const origMethod = proto[method];
      proto[method] = function() {
        if (!this._connectionstatechangepoly) {
          this._connectionstatechangepoly = (e) => {
            const pc = e.target;
            if (pc._lastConnectionState !== pc.connectionState) {
              pc._lastConnectionState = pc.connectionState;
              const newEvent = new Event("connectionstatechange", e);
              pc.dispatchEvent(newEvent);
            }
            return e;
          };
          this.addEventListener(
            "iceconnectionstatechange",
            this._connectionstatechangepoly
          );
        }
        return origMethod.apply(this, arguments);
      };
    });
  }
  function removeExtmapAllowMixed(window2, browserDetails) {
    if (!window2.RTCPeerConnection) {
      return;
    }
    if (browserDetails.browser === "chrome" && browserDetails.version >= 71) {
      return;
    }
    if (browserDetails.browser === "safari" && browserDetails._safariVersion >= 13.1) {
      return;
    }
    const nativeSRD = window2.RTCPeerConnection.prototype.setRemoteDescription;
    window2.RTCPeerConnection.prototype.setRemoteDescription = function setRemoteDescription(desc) {
      if (desc && desc.sdp && desc.sdp.indexOf("\na=extmap-allow-mixed") !== -1) {
        const sdp2 = desc.sdp.split("\n").filter((line) => {
          return line.trim() !== "a=extmap-allow-mixed";
        }).join("\n");
        if (window2.RTCSessionDescription && desc instanceof window2.RTCSessionDescription) {
          arguments[0] = new window2.RTCSessionDescription({
            type: desc.type,
            sdp: sdp2
          });
        } else {
          desc.sdp = sdp2;
        }
      }
      return nativeSRD.apply(this, arguments);
    };
  }
  function shimAddIceCandidateNullOrEmpty(window2, browserDetails) {
    if (!(window2.RTCPeerConnection && window2.RTCPeerConnection.prototype)) {
      return;
    }
    const nativeAddIceCandidate = window2.RTCPeerConnection.prototype.addIceCandidate;
    if (!nativeAddIceCandidate || nativeAddIceCandidate.length === 0) {
      return;
    }
    window2.RTCPeerConnection.prototype.addIceCandidate = function addIceCandidate() {
      if (!arguments[0]) {
        if (arguments[1]) {
          arguments[1].apply(null);
        }
        return Promise.resolve();
      }
      if ((browserDetails.browser === "chrome" && browserDetails.version < 78 || browserDetails.browser === "firefox" && browserDetails.version < 68 || browserDetails.browser === "safari") && arguments[0] && arguments[0].candidate === "") {
        return Promise.resolve();
      }
      return nativeAddIceCandidate.apply(this, arguments);
    };
  }
  function shimParameterlessSetLocalDescription(window2, browserDetails) {
    if (!(window2.RTCPeerConnection && window2.RTCPeerConnection.prototype)) {
      return;
    }
    const nativeSetLocalDescription = window2.RTCPeerConnection.prototype.setLocalDescription;
    if (!nativeSetLocalDescription || nativeSetLocalDescription.length === 0) {
      return;
    }
    window2.RTCPeerConnection.prototype.setLocalDescription = function setLocalDescription() {
      let desc = arguments[0] || {};
      if (typeof desc !== "object" || desc.type && desc.sdp) {
        return nativeSetLocalDescription.apply(this, arguments);
      }
      desc = { type: desc.type, sdp: desc.sdp };
      if (!desc.type) {
        switch (this.signalingState) {
          case "stable":
          case "have-local-offer":
          case "have-remote-pranswer":
            desc.type = "offer";
            break;
          default:
            desc.type = "answer";
            break;
        }
      }
      if (desc.sdp || desc.type !== "offer" && desc.type !== "answer") {
        return nativeSetLocalDescription.apply(this, [desc]);
      }
      const func = desc.type === "offer" ? this.createOffer : this.createAnswer;
      return func.apply(this).then((d) => nativeSetLocalDescription.apply(this, [d]));
    };
  }

  // node_modules/webrtc-adapter/src/js/adapter_factory.js
  var sdp = __toESM(require_sdp());
  function adapterFactory({ window: window2 } = {}, options = {
    shimChrome: true,
    shimFirefox: true,
    shimSafari: true
  }) {
    const logging2 = log;
    const browserDetails = detectBrowser(window2);
    const adapter2 = {
      browserDetails,
      commonShim: common_shim_exports,
      extractVersion,
      disableLog,
      disableWarnings,
      // Expose sdp as a convenience. For production apps include directly.
      sdp
    };
    switch (browserDetails.browser) {
      case "chrome":
        if (!chrome_shim_exports || !shimPeerConnection || !options.shimChrome) {
          logging2("Chrome shim is not included in this adapter release.");
          return adapter2;
        }
        if (browserDetails.version === null) {
          logging2("Chrome shim can not determine version, not shimming.");
          return adapter2;
        }
        logging2("adapter.js shimming chrome.");
        adapter2.browserShim = chrome_shim_exports;
        shimAddIceCandidateNullOrEmpty(window2, browserDetails);
        shimParameterlessSetLocalDescription(window2, browserDetails);
        shimGetUserMedia(window2, browserDetails);
        shimMediaStream(window2, browserDetails);
        shimPeerConnection(window2, browserDetails);
        shimOnTrack(window2, browserDetails);
        shimAddTrackRemoveTrack(window2, browserDetails);
        shimGetSendersWithDtmf(window2, browserDetails);
        shimSenderReceiverGetStats(window2, browserDetails);
        fixNegotiationNeeded(window2, browserDetails);
        shimRTCIceCandidate(window2, browserDetails);
        shimRTCIceCandidateRelayProtocol(window2, browserDetails);
        shimConnectionState(window2, browserDetails);
        shimMaxMessageSize(window2, browserDetails);
        shimSendThrowTypeError(window2, browserDetails);
        removeExtmapAllowMixed(window2, browserDetails);
        break;
      case "firefox":
        if (!firefox_shim_exports || !shimPeerConnection2 || !options.shimFirefox) {
          logging2("Firefox shim is not included in this adapter release.");
          return adapter2;
        }
        logging2("adapter.js shimming firefox.");
        adapter2.browserShim = firefox_shim_exports;
        shimAddIceCandidateNullOrEmpty(window2, browserDetails);
        shimParameterlessSetLocalDescription(window2, browserDetails);
        shimGetUserMedia2(window2, browserDetails);
        shimPeerConnection2(window2, browserDetails);
        shimGetStats(window2, browserDetails);
        shimOnTrack2(window2, browserDetails);
        shimRemoveStream(window2, browserDetails);
        shimSenderGetStats(window2, browserDetails);
        shimReceiverGetStats(window2, browserDetails);
        shimRTCDataChannel(window2, browserDetails);
        shimAddTransceiver(window2, browserDetails);
        shimGetParameters(window2, browserDetails);
        shimCreateOffer(window2, browserDetails);
        shimCreateAnswer(window2, browserDetails);
        shimRTCIceCandidate(window2, browserDetails);
        shimConnectionState(window2, browserDetails);
        shimMaxMessageSize(window2, browserDetails);
        shimSendThrowTypeError(window2, browserDetails);
        break;
      case "safari":
        if (!safari_shim_exports || !options.shimSafari) {
          logging2("Safari shim is not included in this adapter release.");
          return adapter2;
        }
        logging2("adapter.js shimming safari.");
        adapter2.browserShim = safari_shim_exports;
        shimAddIceCandidateNullOrEmpty(window2, browserDetails);
        shimParameterlessSetLocalDescription(window2, browserDetails);
        shimRTCIceServerUrls(window2, browserDetails);
        shimCreateOfferLegacy(window2, browserDetails);
        shimCallbacksAPI(window2, browserDetails);
        shimLocalStreamsAPI(window2, browserDetails);
        shimRemoteStreamsAPI(window2, browserDetails);
        shimTrackEventTransceiver(window2, browserDetails);
        shimGetUserMedia3(window2, browserDetails);
        shimAudioContext(window2, browserDetails);
        shimRTCIceCandidate(window2, browserDetails);
        shimRTCIceCandidateRelayProtocol(window2, browserDetails);
        shimMaxMessageSize(window2, browserDetails);
        shimSendThrowTypeError(window2, browserDetails);
        removeExtmapAllowMixed(window2, browserDetails);
        break;
      default:
        logging2("Unsupported browser!");
        break;
    }
    return adapter2;
  }

  // node_modules/webrtc-adapter/src/js/adapter_core.js
  var adapter = adapterFactory({ window: typeof window === "undefined" ? void 0 : window });
  var adapter_core_default = adapter;

  // node_modules/peerjs/dist/bundler.mjs
  function $parcel$export(e, n, v, s) {
    Object.defineProperty(e, n, { get: v, set: s, enumerable: true, configurable: true });
  }
  var $fcbcc7538a6776d5$export$f1c5f4c9cb95390b = class {
    constructor() {
      this.chunkedMTU = 16300;
      this._dataCount = 1;
      this.chunk = (blob) => {
        const chunks = [];
        const size = blob.byteLength;
        const total = Math.ceil(size / this.chunkedMTU);
        let index = 0;
        let start = 0;
        while (start < size) {
          const end = Math.min(size, start + this.chunkedMTU);
          const b = blob.slice(start, end);
          const chunk = {
            __peerData: this._dataCount,
            n: index,
            data: b,
            total
          };
          chunks.push(chunk);
          start = end;
          index++;
        }
        this._dataCount++;
        return chunks;
      };
    }
  };
  function $fcbcc7538a6776d5$export$52c89ebcdc4f53f2(bufs) {
    let size = 0;
    for (const buf of bufs) size += buf.byteLength;
    const result = new Uint8Array(size);
    let offset = 0;
    for (const buf of bufs) {
      result.set(buf, offset);
      offset += buf.byteLength;
    }
    return result;
  }
  var $fb63e766cfafaab9$var$webRTCAdapter = (
    //@ts-ignore
    (0, adapter_core_default).default || (0, adapter_core_default)
  );
  var $fb63e766cfafaab9$export$25be9502477c137d = new class {
    isWebRTCSupported() {
      return typeof RTCPeerConnection !== "undefined";
    }
    isBrowserSupported() {
      const browser = this.getBrowser();
      const version = this.getVersion();
      const validBrowser = this.supportedBrowsers.includes(browser);
      if (!validBrowser) return false;
      if (browser === "chrome") return version >= this.minChromeVersion;
      if (browser === "firefox") return version >= this.minFirefoxVersion;
      if (browser === "safari") return !this.isIOS && version >= this.minSafariVersion;
      return false;
    }
    getBrowser() {
      return $fb63e766cfafaab9$var$webRTCAdapter.browserDetails.browser;
    }
    getVersion() {
      return $fb63e766cfafaab9$var$webRTCAdapter.browserDetails.version || 0;
    }
    isUnifiedPlanSupported() {
      const browser = this.getBrowser();
      const version = $fb63e766cfafaab9$var$webRTCAdapter.browserDetails.version || 0;
      if (browser === "chrome" && version < this.minChromeVersion) return false;
      if (browser === "firefox" && version >= this.minFirefoxVersion) return true;
      if (!window.RTCRtpTransceiver || !("currentDirection" in RTCRtpTransceiver.prototype)) return false;
      let tempPc;
      let supported = false;
      try {
        tempPc = new RTCPeerConnection();
        tempPc.addTransceiver("audio");
        supported = true;
      } catch (e) {
      } finally {
        if (tempPc) tempPc.close();
      }
      return supported;
    }
    toString() {
      return `Supports:
    browser:${this.getBrowser()}
    version:${this.getVersion()}
    isIOS:${this.isIOS}
    isWebRTCSupported:${this.isWebRTCSupported()}
    isBrowserSupported:${this.isBrowserSupported()}
    isUnifiedPlanSupported:${this.isUnifiedPlanSupported()}`;
    }
    constructor() {
      this.isIOS = typeof navigator !== "undefined" ? [
        "iPad",
        "iPhone",
        "iPod"
      ].includes(navigator.platform) : false;
      this.supportedBrowsers = [
        "firefox",
        "chrome",
        "safari"
      ];
      this.minFirefoxVersion = 59;
      this.minChromeVersion = 72;
      this.minSafariVersion = 605;
    }
  }();
  var $9a84a32bf0bf36bb$export$f35f128fd59ea256 = (id) => {
    return !id || /^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(id);
  };
  var $0e5fd1585784c252$export$4e61f672936bec77 = () => Math.random().toString(36).slice(2);
  var $4f4134156c446392$var$DEFAULT_CONFIG = {
    iceServers: [
      {
        urls: "stun:stun.l.google.com:19302"
      },
      {
        urls: [
          "turn:eu-0.turn.peerjs.com:3478",
          "turn:us-0.turn.peerjs.com:3478"
        ],
        username: "peerjs",
        credential: "peerjsp"
      }
    ],
    sdpSemantics: "unified-plan"
  };
  var $4f4134156c446392$export$f8f26dd395d7e1bd = class extends (0, $fcbcc7538a6776d5$export$f1c5f4c9cb95390b) {
    noop() {
    }
    blobToArrayBuffer(blob, cb) {
      const fr = new FileReader();
      fr.onload = function(evt) {
        if (evt.target) cb(evt.target.result);
      };
      fr.readAsArrayBuffer(blob);
      return fr;
    }
    binaryStringToArrayBuffer(binary) {
      const byteArray = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) byteArray[i] = binary.charCodeAt(i) & 255;
      return byteArray.buffer;
    }
    isSecure() {
      return location.protocol === "https:";
    }
    constructor(...args) {
      super(...args), this.CLOUD_HOST = "0.peerjs.com", this.CLOUD_PORT = 443, // Browsers that need chunking:
      this.chunkedBrowsers = {
        Chrome: 1,
        chrome: 1
      }, // Returns browser-agnostic default config
      this.defaultConfig = $4f4134156c446392$var$DEFAULT_CONFIG, this.browser = (0, $fb63e766cfafaab9$export$25be9502477c137d).getBrowser(), this.browserVersion = (0, $fb63e766cfafaab9$export$25be9502477c137d).getVersion(), this.pack = $0cfd7828ad59115f$export$2a703dbb0cb35339, this.unpack = $0cfd7828ad59115f$export$417857010dc9287f, /**
      * A hash of WebRTC features mapped to booleans that correspond to whether the feature is supported by the current browser.
      *
      * :::caution
      * Only the properties documented here are guaranteed to be present on `util.supports`
      * :::
      */
      this.supports = (function() {
        const supported = {
          browser: (0, $fb63e766cfafaab9$export$25be9502477c137d).isBrowserSupported(),
          webRTC: (0, $fb63e766cfafaab9$export$25be9502477c137d).isWebRTCSupported(),
          audioVideo: false,
          data: false,
          binaryBlob: false,
          reliable: false
        };
        if (!supported.webRTC) return supported;
        let pc;
        try {
          pc = new RTCPeerConnection($4f4134156c446392$var$DEFAULT_CONFIG);
          supported.audioVideo = true;
          let dc;
          try {
            dc = pc.createDataChannel("_PEERJSTEST", {
              ordered: true
            });
            supported.data = true;
            supported.reliable = !!dc.ordered;
            try {
              dc.binaryType = "blob";
              supported.binaryBlob = !(0, $fb63e766cfafaab9$export$25be9502477c137d).isIOS;
            } catch (e) {
            }
          } catch (e) {
          } finally {
            if (dc) dc.close();
          }
        } catch (e) {
        } finally {
          if (pc) pc.close();
        }
        return supported;
      })(), // Ensure alphanumeric ids
      this.validateId = (0, $9a84a32bf0bf36bb$export$f35f128fd59ea256), this.randomToken = (0, $0e5fd1585784c252$export$4e61f672936bec77);
    }
  };
  var $4f4134156c446392$export$7debb50ef11d5e0b = new $4f4134156c446392$export$f8f26dd395d7e1bd();
  var $257947e92926277a$var$LOG_PREFIX = "PeerJS: ";
  var $257947e92926277a$var$Logger = class {
    get logLevel() {
      return this._logLevel;
    }
    set logLevel(logLevel) {
      this._logLevel = logLevel;
    }
    log(...args) {
      if (this._logLevel >= 3) this._print(3, ...args);
    }
    warn(...args) {
      if (this._logLevel >= 2) this._print(2, ...args);
    }
    error(...args) {
      if (this._logLevel >= 1) this._print(1, ...args);
    }
    setLogFunction(fn) {
      this._print = fn;
    }
    _print(logLevel, ...rest) {
      const copy = [
        $257947e92926277a$var$LOG_PREFIX,
        ...rest
      ];
      for (const i in copy) if (copy[i] instanceof Error) copy[i] = "(" + copy[i].name + ") " + copy[i].message;
      if (logLevel >= 3) console.log(...copy);
      else if (logLevel >= 2) console.warn("WARNING", ...copy);
      else if (logLevel >= 1) console.error("ERROR", ...copy);
    }
    constructor() {
      this._logLevel = 0;
    }
  };
  var $257947e92926277a$export$2e2bcd8739ae039 = new $257947e92926277a$var$Logger();
  var $c4dcfd1d1ea86647$exports = {};
  var $c4dcfd1d1ea86647$var$has = Object.prototype.hasOwnProperty;
  var $c4dcfd1d1ea86647$var$prefix = "~";
  function $c4dcfd1d1ea86647$var$Events() {
  }
  if (Object.create) {
    $c4dcfd1d1ea86647$var$Events.prototype = /* @__PURE__ */ Object.create(null);
    if (!new $c4dcfd1d1ea86647$var$Events().__proto__) $c4dcfd1d1ea86647$var$prefix = false;
  }
  function $c4dcfd1d1ea86647$var$EE(fn, context, once2) {
    this.fn = fn;
    this.context = context;
    this.once = once2 || false;
  }
  function $c4dcfd1d1ea86647$var$addListener(emitter, event, fn, context, once2) {
    if (typeof fn !== "function") throw new TypeError("The listener must be a function");
    var listener = new $c4dcfd1d1ea86647$var$EE(fn, context || emitter, once2), evt = $c4dcfd1d1ea86647$var$prefix ? $c4dcfd1d1ea86647$var$prefix + event : event;
    if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
    else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
    else emitter._events[evt] = [
      emitter._events[evt],
      listener
    ];
    return emitter;
  }
  function $c4dcfd1d1ea86647$var$clearEvent(emitter, evt) {
    if (--emitter._eventsCount === 0) emitter._events = new $c4dcfd1d1ea86647$var$Events();
    else delete emitter._events[evt];
  }
  function $c4dcfd1d1ea86647$var$EventEmitter() {
    this._events = new $c4dcfd1d1ea86647$var$Events();
    this._eventsCount = 0;
  }
  $c4dcfd1d1ea86647$var$EventEmitter.prototype.eventNames = function eventNames() {
    var names = [], events, name;
    if (this._eventsCount === 0) return names;
    for (name in events = this._events) if ($c4dcfd1d1ea86647$var$has.call(events, name)) names.push($c4dcfd1d1ea86647$var$prefix ? name.slice(1) : name);
    if (Object.getOwnPropertySymbols) return names.concat(Object.getOwnPropertySymbols(events));
    return names;
  };
  $c4dcfd1d1ea86647$var$EventEmitter.prototype.listeners = function listeners(event) {
    var evt = $c4dcfd1d1ea86647$var$prefix ? $c4dcfd1d1ea86647$var$prefix + event : event, handlers = this._events[evt];
    if (!handlers) return [];
    if (handlers.fn) return [
      handlers.fn
    ];
    for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) ee[i] = handlers[i].fn;
    return ee;
  };
  $c4dcfd1d1ea86647$var$EventEmitter.prototype.listenerCount = function listenerCount(event) {
    var evt = $c4dcfd1d1ea86647$var$prefix ? $c4dcfd1d1ea86647$var$prefix + event : event, listeners2 = this._events[evt];
    if (!listeners2) return 0;
    if (listeners2.fn) return 1;
    return listeners2.length;
  };
  $c4dcfd1d1ea86647$var$EventEmitter.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
    var evt = $c4dcfd1d1ea86647$var$prefix ? $c4dcfd1d1ea86647$var$prefix + event : event;
    if (!this._events[evt]) return false;
    var listeners2 = this._events[evt], len = arguments.length, args, i;
    if (listeners2.fn) {
      if (listeners2.once) this.removeListener(event, listeners2.fn, void 0, true);
      switch (len) {
        case 1:
          return listeners2.fn.call(listeners2.context), true;
        case 2:
          return listeners2.fn.call(listeners2.context, a1), true;
        case 3:
          return listeners2.fn.call(listeners2.context, a1, a2), true;
        case 4:
          return listeners2.fn.call(listeners2.context, a1, a2, a3), true;
        case 5:
          return listeners2.fn.call(listeners2.context, a1, a2, a3, a4), true;
        case 6:
          return listeners2.fn.call(listeners2.context, a1, a2, a3, a4, a5), true;
      }
      for (i = 1, args = new Array(len - 1); i < len; i++) args[i - 1] = arguments[i];
      listeners2.fn.apply(listeners2.context, args);
    } else {
      var length = listeners2.length, j;
      for (i = 0; i < length; i++) {
        if (listeners2[i].once) this.removeListener(event, listeners2[i].fn, void 0, true);
        switch (len) {
          case 1:
            listeners2[i].fn.call(listeners2[i].context);
            break;
          case 2:
            listeners2[i].fn.call(listeners2[i].context, a1);
            break;
          case 3:
            listeners2[i].fn.call(listeners2[i].context, a1, a2);
            break;
          case 4:
            listeners2[i].fn.call(listeners2[i].context, a1, a2, a3);
            break;
          default:
            if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) args[j - 1] = arguments[j];
            listeners2[i].fn.apply(listeners2[i].context, args);
        }
      }
    }
    return true;
  };
  $c4dcfd1d1ea86647$var$EventEmitter.prototype.on = function on(event, fn, context) {
    return $c4dcfd1d1ea86647$var$addListener(this, event, fn, context, false);
  };
  $c4dcfd1d1ea86647$var$EventEmitter.prototype.once = function once(event, fn, context) {
    return $c4dcfd1d1ea86647$var$addListener(this, event, fn, context, true);
  };
  $c4dcfd1d1ea86647$var$EventEmitter.prototype.removeListener = function removeListener(event, fn, context, once2) {
    var evt = $c4dcfd1d1ea86647$var$prefix ? $c4dcfd1d1ea86647$var$prefix + event : event;
    if (!this._events[evt]) return this;
    if (!fn) {
      $c4dcfd1d1ea86647$var$clearEvent(this, evt);
      return this;
    }
    var listeners2 = this._events[evt];
    if (listeners2.fn) {
      if (listeners2.fn === fn && (!once2 || listeners2.once) && (!context || listeners2.context === context)) $c4dcfd1d1ea86647$var$clearEvent(this, evt);
    } else {
      for (var i = 0, events = [], length = listeners2.length; i < length; i++) if (listeners2[i].fn !== fn || once2 && !listeners2[i].once || context && listeners2[i].context !== context) events.push(listeners2[i]);
      if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
      else $c4dcfd1d1ea86647$var$clearEvent(this, evt);
    }
    return this;
  };
  $c4dcfd1d1ea86647$var$EventEmitter.prototype.removeAllListeners = function removeAllListeners(event) {
    var evt;
    if (event) {
      evt = $c4dcfd1d1ea86647$var$prefix ? $c4dcfd1d1ea86647$var$prefix + event : event;
      if (this._events[evt]) $c4dcfd1d1ea86647$var$clearEvent(this, evt);
    } else {
      this._events = new $c4dcfd1d1ea86647$var$Events();
      this._eventsCount = 0;
    }
    return this;
  };
  $c4dcfd1d1ea86647$var$EventEmitter.prototype.off = $c4dcfd1d1ea86647$var$EventEmitter.prototype.removeListener;
  $c4dcfd1d1ea86647$var$EventEmitter.prototype.addListener = $c4dcfd1d1ea86647$var$EventEmitter.prototype.on;
  $c4dcfd1d1ea86647$var$EventEmitter.prefixed = $c4dcfd1d1ea86647$var$prefix;
  $c4dcfd1d1ea86647$var$EventEmitter.EventEmitter = $c4dcfd1d1ea86647$var$EventEmitter;
  $c4dcfd1d1ea86647$exports = $c4dcfd1d1ea86647$var$EventEmitter;
  var $78455e22dea96b8c$exports = {};
  $parcel$export($78455e22dea96b8c$exports, "ConnectionType", () => $78455e22dea96b8c$export$3157d57b4135e3bc);
  $parcel$export($78455e22dea96b8c$exports, "PeerErrorType", () => $78455e22dea96b8c$export$9547aaa2e39030ff);
  $parcel$export($78455e22dea96b8c$exports, "BaseConnectionErrorType", () => $78455e22dea96b8c$export$7974935686149686);
  $parcel$export($78455e22dea96b8c$exports, "DataConnectionErrorType", () => $78455e22dea96b8c$export$49ae800c114df41d);
  $parcel$export($78455e22dea96b8c$exports, "SerializationType", () => $78455e22dea96b8c$export$89f507cf986a947);
  $parcel$export($78455e22dea96b8c$exports, "SocketEventType", () => $78455e22dea96b8c$export$3b5c4a4b6354f023);
  $parcel$export($78455e22dea96b8c$exports, "ServerMessageType", () => $78455e22dea96b8c$export$adb4a1754da6f10d);
  var $78455e22dea96b8c$export$3157d57b4135e3bc = /* @__PURE__ */ (function(ConnectionType) {
    ConnectionType["Data"] = "data";
    ConnectionType["Media"] = "media";
    return ConnectionType;
  })({});
  var $78455e22dea96b8c$export$9547aaa2e39030ff = /* @__PURE__ */ (function(PeerErrorType) {
    PeerErrorType["BrowserIncompatible"] = "browser-incompatible";
    PeerErrorType["Disconnected"] = "disconnected";
    PeerErrorType["InvalidID"] = "invalid-id";
    PeerErrorType["InvalidKey"] = "invalid-key";
    PeerErrorType["Network"] = "network";
    PeerErrorType["PeerUnavailable"] = "peer-unavailable";
    PeerErrorType["SslUnavailable"] = "ssl-unavailable";
    PeerErrorType["ServerError"] = "server-error";
    PeerErrorType["SocketError"] = "socket-error";
    PeerErrorType["SocketClosed"] = "socket-closed";
    PeerErrorType["UnavailableID"] = "unavailable-id";
    PeerErrorType["WebRTC"] = "webrtc";
    return PeerErrorType;
  })({});
  var $78455e22dea96b8c$export$7974935686149686 = /* @__PURE__ */ (function(BaseConnectionErrorType) {
    BaseConnectionErrorType["NegotiationFailed"] = "negotiation-failed";
    BaseConnectionErrorType["ConnectionClosed"] = "connection-closed";
    return BaseConnectionErrorType;
  })({});
  var $78455e22dea96b8c$export$49ae800c114df41d = /* @__PURE__ */ (function(DataConnectionErrorType) {
    DataConnectionErrorType["NotOpenYet"] = "not-open-yet";
    DataConnectionErrorType["MessageToBig"] = "message-too-big";
    return DataConnectionErrorType;
  })({});
  var $78455e22dea96b8c$export$89f507cf986a947 = /* @__PURE__ */ (function(SerializationType) {
    SerializationType["Binary"] = "binary";
    SerializationType["BinaryUTF8"] = "binary-utf8";
    SerializationType["JSON"] = "json";
    SerializationType["None"] = "raw";
    return SerializationType;
  })({});
  var $78455e22dea96b8c$export$3b5c4a4b6354f023 = /* @__PURE__ */ (function(SocketEventType) {
    SocketEventType["Message"] = "message";
    SocketEventType["Disconnected"] = "disconnected";
    SocketEventType["Error"] = "error";
    SocketEventType["Close"] = "close";
    return SocketEventType;
  })({});
  var $78455e22dea96b8c$export$adb4a1754da6f10d = /* @__PURE__ */ (function(ServerMessageType) {
    ServerMessageType["Heartbeat"] = "HEARTBEAT";
    ServerMessageType["Candidate"] = "CANDIDATE";
    ServerMessageType["Offer"] = "OFFER";
    ServerMessageType["Answer"] = "ANSWER";
    ServerMessageType["Open"] = "OPEN";
    ServerMessageType["Error"] = "ERROR";
    ServerMessageType["IdTaken"] = "ID-TAKEN";
    ServerMessageType["InvalidKey"] = "INVALID-KEY";
    ServerMessageType["Leave"] = "LEAVE";
    ServerMessageType["Expire"] = "EXPIRE";
    return ServerMessageType;
  })({});
  var $520832d44ba058c8$export$83d89fbfd8236492 = "1.5.5";
  var $8f5bfa60836d261d$export$4798917dbf149b79 = class extends (0, $c4dcfd1d1ea86647$exports.EventEmitter) {
    constructor(secure, host, port, path, key, pingInterval = 5e3) {
      super(), this.pingInterval = pingInterval, this._disconnected = true, this._messagesQueue = [];
      const wsProtocol = secure ? "wss://" : "ws://";
      this._baseUrl = wsProtocol + host + ":" + port + path + "peerjs?key=" + key;
    }
    start(id, token) {
      this._id = id;
      const wsUrl = `${this._baseUrl}&id=${id}&token=${token}`;
      if (!!this._socket || !this._disconnected) return;
      this._socket = new WebSocket(wsUrl + "&version=" + (0, $520832d44ba058c8$export$83d89fbfd8236492));
      this._disconnected = false;
      this._socket.onmessage = (event) => {
        let data;
        try {
          data = JSON.parse(event.data);
          (0, $257947e92926277a$export$2e2bcd8739ae039).log("Server message received:", data);
        } catch (e) {
          (0, $257947e92926277a$export$2e2bcd8739ae039).log("Invalid server message", event.data);
          return;
        }
        this.emit((0, $78455e22dea96b8c$export$3b5c4a4b6354f023).Message, data);
      };
      this._socket.onclose = (event) => {
        if (this._disconnected) return;
        (0, $257947e92926277a$export$2e2bcd8739ae039).log("Socket closed.", event);
        this._cleanup();
        this._disconnected = true;
        this.emit((0, $78455e22dea96b8c$export$3b5c4a4b6354f023).Disconnected);
      };
      this._socket.onopen = () => {
        if (this._disconnected) return;
        this._sendQueuedMessages();
        (0, $257947e92926277a$export$2e2bcd8739ae039).log("Socket open");
        this._scheduleHeartbeat();
      };
    }
    _scheduleHeartbeat() {
      this._wsPingTimer = setTimeout(() => {
        this._sendHeartbeat();
      }, this.pingInterval);
    }
    _sendHeartbeat() {
      if (!this._wsOpen()) {
        (0, $257947e92926277a$export$2e2bcd8739ae039).log(`Cannot send heartbeat, because socket closed`);
        return;
      }
      const message = JSON.stringify({
        type: (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Heartbeat
      });
      this._socket.send(message);
      this._scheduleHeartbeat();
    }
    /** Is the websocket currently open? */
    _wsOpen() {
      return !!this._socket && this._socket.readyState === 1;
    }
    /** Send queued messages. */
    _sendQueuedMessages() {
      const copiedQueue = [
        ...this._messagesQueue
      ];
      this._messagesQueue = [];
      for (const message of copiedQueue) this.send(message);
    }
    /** Exposed send for DC & Peer. */
    send(data) {
      if (this._disconnected) return;
      if (!this._id) {
        this._messagesQueue.push(data);
        return;
      }
      if (!data.type) {
        this.emit((0, $78455e22dea96b8c$export$3b5c4a4b6354f023).Error, "Invalid message");
        return;
      }
      if (!this._wsOpen()) return;
      const message = JSON.stringify(data);
      this._socket.send(message);
    }
    close() {
      if (this._disconnected) return;
      this._cleanup();
      this._disconnected = true;
    }
    _cleanup() {
      if (this._socket) {
        this._socket.onopen = this._socket.onmessage = this._socket.onclose = null;
        this._socket.close();
        this._socket = void 0;
      }
      clearTimeout(this._wsPingTimer);
    }
  };
  var $b82fb8fc0514bfc1$export$89e6bb5ad64bf4a = class {
    constructor(connection) {
      this.connection = connection;
    }
    /** Returns a PeerConnection object set up correctly (for data, media). */
    startConnection(options) {
      const peerConnection = this._startPeerConnection();
      this.connection.peerConnection = peerConnection;
      if (this.connection.type === (0, $78455e22dea96b8c$export$3157d57b4135e3bc).Media && options._stream) this._addTracksToConnection(options._stream, peerConnection);
      if (options.originator) {
        const dataConnection = this.connection;
        const config = {
          ordered: !!options.reliable
        };
        const dataChannel = peerConnection.createDataChannel(dataConnection.label, config);
        dataConnection._initializeDataChannel(dataChannel);
        this._makeOffer();
      } else this.handleSDP("OFFER", options.sdp);
    }
    /** Start a PC. */
    _startPeerConnection() {
      (0, $257947e92926277a$export$2e2bcd8739ae039).log("Creating RTCPeerConnection.");
      const peerConnection = new RTCPeerConnection(this.connection.provider.options.config);
      this._setupListeners(peerConnection);
      return peerConnection;
    }
    /** Set up various WebRTC listeners. */
    _setupListeners(peerConnection) {
      const peerId = this.connection.peer;
      const connectionId = this.connection.connectionId;
      const connectionType = this.connection.type;
      const provider = this.connection.provider;
      (0, $257947e92926277a$export$2e2bcd8739ae039).log("Listening for ICE candidates.");
      peerConnection.onicecandidate = (evt) => {
        if (!evt.candidate || !evt.candidate.candidate) return;
        (0, $257947e92926277a$export$2e2bcd8739ae039).log(`Received ICE candidates for ${peerId}:`, evt.candidate);
        provider.socket.send({
          type: (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Candidate,
          payload: {
            candidate: evt.candidate,
            type: connectionType,
            connectionId
          },
          dst: peerId
        });
      };
      peerConnection.oniceconnectionstatechange = () => {
        switch (peerConnection.iceConnectionState) {
          case "failed":
            (0, $257947e92926277a$export$2e2bcd8739ae039).log("iceConnectionState is failed, closing connections to " + peerId);
            this.connection.emitError((0, $78455e22dea96b8c$export$7974935686149686).NegotiationFailed, "Negotiation of connection to " + peerId + " failed.");
            this.connection.close();
            break;
          case "closed":
            (0, $257947e92926277a$export$2e2bcd8739ae039).log("iceConnectionState is closed, closing connections to " + peerId);
            this.connection.emitError((0, $78455e22dea96b8c$export$7974935686149686).ConnectionClosed, "Connection to " + peerId + " closed.");
            this.connection.close();
            break;
          case "disconnected":
            (0, $257947e92926277a$export$2e2bcd8739ae039).log("iceConnectionState changed to disconnected on the connection with " + peerId);
            break;
          case "completed":
            peerConnection.onicecandidate = () => {
            };
            break;
        }
        this.connection.emit("iceStateChanged", peerConnection.iceConnectionState);
      };
      (0, $257947e92926277a$export$2e2bcd8739ae039).log("Listening for data channel");
      peerConnection.ondatachannel = (evt) => {
        (0, $257947e92926277a$export$2e2bcd8739ae039).log("Received data channel");
        const dataChannel = evt.channel;
        const connection = provider.getConnection(peerId, connectionId);
        connection._initializeDataChannel(dataChannel);
      };
      (0, $257947e92926277a$export$2e2bcd8739ae039).log("Listening for remote stream");
      peerConnection.ontrack = (evt) => {
        (0, $257947e92926277a$export$2e2bcd8739ae039).log("Received remote stream");
        const stream = evt.streams[0];
        const connection = provider.getConnection(peerId, connectionId);
        if (connection.type === (0, $78455e22dea96b8c$export$3157d57b4135e3bc).Media) {
          const mediaConnection = connection;
          this._addStreamToMediaConnection(stream, mediaConnection);
        }
      };
    }
    cleanup() {
      (0, $257947e92926277a$export$2e2bcd8739ae039).log("Cleaning up PeerConnection to " + this.connection.peer);
      const peerConnection = this.connection.peerConnection;
      if (!peerConnection) return;
      this.connection.peerConnection = null;
      peerConnection.onicecandidate = peerConnection.oniceconnectionstatechange = peerConnection.ondatachannel = peerConnection.ontrack = () => {
      };
      const peerConnectionNotClosed = peerConnection.signalingState !== "closed";
      let dataChannelNotClosed = false;
      const dataChannel = this.connection.dataChannel;
      if (dataChannel) dataChannelNotClosed = !!dataChannel.readyState && dataChannel.readyState !== "closed";
      if (peerConnectionNotClosed || dataChannelNotClosed) peerConnection.close();
    }
    async _makeOffer() {
      const peerConnection = this.connection.peerConnection;
      const provider = this.connection.provider;
      try {
        const offer = await peerConnection.createOffer(this.connection.options.constraints);
        (0, $257947e92926277a$export$2e2bcd8739ae039).log("Created offer.");
        if (this.connection.options.sdpTransform && typeof this.connection.options.sdpTransform === "function") offer.sdp = this.connection.options.sdpTransform(offer.sdp) || offer.sdp;
        try {
          await peerConnection.setLocalDescription(offer);
          (0, $257947e92926277a$export$2e2bcd8739ae039).log("Set localDescription:", offer, `for:${this.connection.peer}`);
          let payload = {
            sdp: offer,
            type: this.connection.type,
            connectionId: this.connection.connectionId,
            metadata: this.connection.metadata
          };
          if (this.connection.type === (0, $78455e22dea96b8c$export$3157d57b4135e3bc).Data) {
            const dataConnection = this.connection;
            payload = {
              ...payload,
              label: dataConnection.label,
              reliable: dataConnection.reliable,
              serialization: dataConnection.serialization
            };
          }
          provider.socket.send({
            type: (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Offer,
            payload,
            dst: this.connection.peer
          });
        } catch (err) {
          if (err != "OperationError: Failed to set local offer sdp: Called in wrong state: kHaveRemoteOffer") {
            provider.emitError((0, $78455e22dea96b8c$export$9547aaa2e39030ff).WebRTC, err);
            (0, $257947e92926277a$export$2e2bcd8739ae039).log("Failed to setLocalDescription, ", err);
          }
        }
      } catch (err_1) {
        provider.emitError((0, $78455e22dea96b8c$export$9547aaa2e39030ff).WebRTC, err_1);
        (0, $257947e92926277a$export$2e2bcd8739ae039).log("Failed to createOffer, ", err_1);
      }
    }
    async _makeAnswer() {
      const peerConnection = this.connection.peerConnection;
      const provider = this.connection.provider;
      try {
        const answer = await peerConnection.createAnswer();
        (0, $257947e92926277a$export$2e2bcd8739ae039).log("Created answer.");
        if (this.connection.options.sdpTransform && typeof this.connection.options.sdpTransform === "function") answer.sdp = this.connection.options.sdpTransform(answer.sdp) || answer.sdp;
        try {
          await peerConnection.setLocalDescription(answer);
          (0, $257947e92926277a$export$2e2bcd8739ae039).log(`Set localDescription:`, answer, `for:${this.connection.peer}`);
          provider.socket.send({
            type: (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Answer,
            payload: {
              sdp: answer,
              type: this.connection.type,
              connectionId: this.connection.connectionId
            },
            dst: this.connection.peer
          });
        } catch (err) {
          provider.emitError((0, $78455e22dea96b8c$export$9547aaa2e39030ff).WebRTC, err);
          (0, $257947e92926277a$export$2e2bcd8739ae039).log("Failed to setLocalDescription, ", err);
        }
      } catch (err_1) {
        provider.emitError((0, $78455e22dea96b8c$export$9547aaa2e39030ff).WebRTC, err_1);
        (0, $257947e92926277a$export$2e2bcd8739ae039).log("Failed to create answer, ", err_1);
      }
    }
    /** Handle an SDP. */
    async handleSDP(type, sdp2) {
      sdp2 = new RTCSessionDescription(sdp2);
      const peerConnection = this.connection.peerConnection;
      const provider = this.connection.provider;
      (0, $257947e92926277a$export$2e2bcd8739ae039).log("Setting remote description", sdp2);
      const self = this;
      try {
        await peerConnection.setRemoteDescription(sdp2);
        (0, $257947e92926277a$export$2e2bcd8739ae039).log(`Set remoteDescription:${type} for:${this.connection.peer}`);
        if (type === "OFFER") await self._makeAnswer();
      } catch (err) {
        provider.emitError((0, $78455e22dea96b8c$export$9547aaa2e39030ff).WebRTC, err);
        (0, $257947e92926277a$export$2e2bcd8739ae039).log("Failed to setRemoteDescription, ", err);
      }
    }
    /** Handle a candidate. */
    async handleCandidate(ice) {
      (0, $257947e92926277a$export$2e2bcd8739ae039).log(`handleCandidate:`, ice);
      try {
        await this.connection.peerConnection.addIceCandidate(ice);
        (0, $257947e92926277a$export$2e2bcd8739ae039).log(`Added ICE candidate for:${this.connection.peer}`);
      } catch (err) {
        this.connection.provider.emitError((0, $78455e22dea96b8c$export$9547aaa2e39030ff).WebRTC, err);
        (0, $257947e92926277a$export$2e2bcd8739ae039).log("Failed to handleCandidate, ", err);
      }
    }
    _addTracksToConnection(stream, peerConnection) {
      (0, $257947e92926277a$export$2e2bcd8739ae039).log(`add tracks from stream ${stream.id} to peer connection`);
      if (!peerConnection.addTrack) return (0, $257947e92926277a$export$2e2bcd8739ae039).error(`Your browser does't support RTCPeerConnection#addTrack. Ignored.`);
      stream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, stream);
      });
    }
    _addStreamToMediaConnection(stream, mediaConnection) {
      (0, $257947e92926277a$export$2e2bcd8739ae039).log(`add stream ${stream.id} to media connection ${mediaConnection.connectionId}`);
      mediaConnection.addStream(stream);
    }
  };
  var $23779d1881157a18$export$6a678e589c8a4542 = class extends (0, $c4dcfd1d1ea86647$exports.EventEmitter) {
    /**
    * Emits a typed error message.
    *
    * @internal
    */
    emitError(type, err) {
      (0, $257947e92926277a$export$2e2bcd8739ae039).error("Error:", err);
      this.emit("error", new $23779d1881157a18$export$98871882f492de82(`${type}`, err));
    }
  };
  var $23779d1881157a18$export$98871882f492de82 = class extends Error {
    /**
    * @internal
    */
    constructor(type, err) {
      if (typeof err === "string") super(err);
      else {
        super();
        Object.assign(this, err);
      }
      this.type = type;
    }
  };
  var $5045192fc6d387ba$export$23a2a68283c24d80 = class extends (0, $23779d1881157a18$export$6a678e589c8a4542) {
    /**
    * Whether the media connection is active (e.g. your call has been answered).
    * You can check this if you want to set a maximum wait time for a one-sided call.
    */
    get open() {
      return this._open;
    }
    constructor(peer, provider, options) {
      super(), this.peer = peer, this.provider = provider, this.options = options, this._open = false;
      this.metadata = options.metadata;
    }
  };
  var $5c1d08c7c57da9a3$export$4a84e95a2324ac29 = class _$5c1d08c7c57da9a3$export$4a84e95a2324ac29 extends (0, $5045192fc6d387ba$export$23a2a68283c24d80) {
    static #_ = this.ID_PREFIX = "mc_";
    /**
    * For media connections, this is always 'media'.
    */
    get type() {
      return (0, $78455e22dea96b8c$export$3157d57b4135e3bc).Media;
    }
    get localStream() {
      return this._localStream;
    }
    get remoteStream() {
      return this._remoteStream;
    }
    constructor(peerId, provider, options) {
      super(peerId, provider, options);
      this._localStream = this.options._stream;
      this.connectionId = this.options.connectionId || _$5c1d08c7c57da9a3$export$4a84e95a2324ac29.ID_PREFIX + (0, $4f4134156c446392$export$7debb50ef11d5e0b).randomToken();
      this._negotiator = new (0, $b82fb8fc0514bfc1$export$89e6bb5ad64bf4a)(this);
      if (this._localStream) this._negotiator.startConnection({
        _stream: this._localStream,
        originator: true
      });
    }
    /** Called by the Negotiator when the DataChannel is ready. */
    _initializeDataChannel(dc) {
      this.dataChannel = dc;
      this.dataChannel.onopen = () => {
        (0, $257947e92926277a$export$2e2bcd8739ae039).log(`DC#${this.connectionId} dc connection success`);
        this.emit("willCloseOnRemote");
      };
      this.dataChannel.onclose = () => {
        (0, $257947e92926277a$export$2e2bcd8739ae039).log(`DC#${this.connectionId} dc closed for:`, this.peer);
        this.close();
      };
    }
    addStream(remoteStream) {
      (0, $257947e92926277a$export$2e2bcd8739ae039).log("Receiving stream", remoteStream);
      this._remoteStream = remoteStream;
      super.emit("stream", remoteStream);
    }
    /**
    * @internal
    */
    handleMessage(message) {
      const type = message.type;
      const payload = message.payload;
      switch (message.type) {
        case (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Answer:
          this._negotiator.handleSDP(type, payload.sdp);
          this._open = true;
          break;
        case (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Candidate:
          this._negotiator.handleCandidate(payload.candidate);
          break;
        default:
          (0, $257947e92926277a$export$2e2bcd8739ae039).warn(`Unrecognized message type:${type} from peer:${this.peer}`);
          break;
      }
    }
    /**
         * When receiving a {@apilink PeerEvents | `call`} event on a peer, you can call
         * `answer` on the media connection provided by the callback to accept the call
         * and optionally send your own media stream.
    
         *
         * @param stream A WebRTC media stream.
         * @param options
         * @returns
         */
    answer(stream, options = {}) {
      if (this._localStream) {
        (0, $257947e92926277a$export$2e2bcd8739ae039).warn("Local stream already exists on this MediaConnection. Are you answering a call twice?");
        return;
      }
      this._localStream = stream;
      if (options && options.sdpTransform) this.options.sdpTransform = options.sdpTransform;
      this._negotiator.startConnection({
        ...this.options._payload,
        _stream: stream
      });
      const messages = this.provider._getMessages(this.connectionId);
      for (const message of messages) this.handleMessage(message);
      this._open = true;
    }
    /**
    * Exposed functionality for users.
    */
    /**
    * Closes the media connection.
    */
    close() {
      if (this._negotiator) {
        this._negotiator.cleanup();
        this._negotiator = null;
      }
      this._localStream = null;
      this._remoteStream = null;
      if (this.provider) {
        this.provider._removeConnection(this);
        this.provider = null;
      }
      if (this.options && this.options._stream) this.options._stream = null;
      if (!this.open) return;
      this._open = false;
      super.emit("close");
    }
  };
  var $abf266641927cd89$export$2c4e825dc9120f87 = class {
    constructor(_options) {
      this._options = _options;
    }
    _buildRequest(method) {
      const protocol = this._options.secure ? "https" : "http";
      const { host, port, path, key } = this._options;
      const url = new URL(`${protocol}://${host}:${port}${path}${key}/${method}`);
      url.searchParams.set("ts", `${Date.now()}${Math.random()}`);
      url.searchParams.set("version", (0, $520832d44ba058c8$export$83d89fbfd8236492));
      return fetch(url.href, {
        referrerPolicy: this._options.referrerPolicy
      });
    }
    /** Get a unique ID from the server via XHR and initialize with it. */
    async retrieveId() {
      try {
        const response = await this._buildRequest("id");
        if (response.status !== 200) throw new Error(`Error. Status:${response.status}`);
        return response.text();
      } catch (error) {
        (0, $257947e92926277a$export$2e2bcd8739ae039).error("Error retrieving ID", error);
        let pathError = "";
        if (this._options.path === "/" && this._options.host !== (0, $4f4134156c446392$export$7debb50ef11d5e0b).CLOUD_HOST) pathError = " If you passed in a `path` to your self-hosted PeerServer, you'll also need to pass in that same path when creating a new Peer.";
        throw new Error("Could not get an ID from the server." + pathError);
      }
    }
    /** @deprecated */
    async listAllPeers() {
      try {
        const response = await this._buildRequest("peers");
        if (response.status !== 200) {
          if (response.status === 401) {
            let helpfulError = "";
            if (this._options.host === (0, $4f4134156c446392$export$7debb50ef11d5e0b).CLOUD_HOST) helpfulError = "It looks like you're using the cloud server. You can email team@peerjs.com to enable peer listing for your API key.";
            else helpfulError = "You need to enable `allow_discovery` on your self-hosted PeerServer to use this feature.";
            throw new Error("It doesn't look like you have permission to list peers IDs. " + helpfulError);
          }
          throw new Error(`Error. Status:${response.status}`);
        }
        return response.json();
      } catch (error) {
        (0, $257947e92926277a$export$2e2bcd8739ae039).error("Error retrieving list peers", error);
        throw new Error("Could not get list peers from the server." + error);
      }
    }
  };
  var $6366c4ca161bc297$export$d365f7ad9d7df9c9 = class _$6366c4ca161bc297$export$d365f7ad9d7df9c9 extends (0, $5045192fc6d387ba$export$23a2a68283c24d80) {
    static #_ = this.ID_PREFIX = "dc_";
    static #_2 = this.MAX_BUFFERED_AMOUNT = 8388608;
    get type() {
      return (0, $78455e22dea96b8c$export$3157d57b4135e3bc).Data;
    }
    constructor(peerId, provider, options) {
      super(peerId, provider, options);
      this.connectionId = this.options.connectionId || _$6366c4ca161bc297$export$d365f7ad9d7df9c9.ID_PREFIX + (0, $0e5fd1585784c252$export$4e61f672936bec77)();
      this.label = this.options.label || this.connectionId;
      this.reliable = !!this.options.reliable;
      this._negotiator = new (0, $b82fb8fc0514bfc1$export$89e6bb5ad64bf4a)(this);
      this._negotiator.startConnection(this.options._payload || {
        originator: true,
        reliable: this.reliable
      });
    }
    /** Called by the Negotiator when the DataChannel is ready. */
    _initializeDataChannel(dc) {
      this.dataChannel = dc;
      this.dataChannel.onopen = () => {
        (0, $257947e92926277a$export$2e2bcd8739ae039).log(`DC#${this.connectionId} dc connection success`);
        this._open = true;
        this.emit("open");
      };
      this.dataChannel.onmessage = (e) => {
        (0, $257947e92926277a$export$2e2bcd8739ae039).log(`DC#${this.connectionId} dc onmessage:`, e.data);
      };
      this.dataChannel.onclose = () => {
        (0, $257947e92926277a$export$2e2bcd8739ae039).log(`DC#${this.connectionId} dc closed for:`, this.peer);
        this.close();
      };
    }
    /**
    * Exposed functionality for users.
    */
    /** Allows user to close connection. */
    close(options) {
      if (options?.flush) {
        this.send({
          __peerData: {
            type: "close"
          }
        });
        return;
      }
      if (this._negotiator) {
        this._negotiator.cleanup();
        this._negotiator = null;
      }
      if (this.provider) {
        this.provider._removeConnection(this);
        this.provider = null;
      }
      if (this.dataChannel) {
        this.dataChannel.onopen = null;
        this.dataChannel.onmessage = null;
        this.dataChannel.onclose = null;
        this.dataChannel = null;
      }
      if (!this.open) return;
      this._open = false;
      super.emit("close");
    }
    /** Allows user to send data. */
    send(data, chunked = false) {
      if (!this.open) {
        this.emitError((0, $78455e22dea96b8c$export$49ae800c114df41d).NotOpenYet, "Connection is not open. You should listen for the `open` event before sending messages.");
        return;
      }
      return this._send(data, chunked);
    }
    async handleMessage(message) {
      const payload = message.payload;
      switch (message.type) {
        case (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Answer:
          await this._negotiator.handleSDP(message.type, payload.sdp);
          break;
        case (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Candidate:
          await this._negotiator.handleCandidate(payload.candidate);
          break;
        default:
          (0, $257947e92926277a$export$2e2bcd8739ae039).warn("Unrecognized message type:", message.type, "from peer:", this.peer);
          break;
      }
    }
  };
  var $a229bedbcaa6ca23$export$ff7c9d4c11d94e8b = class extends (0, $6366c4ca161bc297$export$d365f7ad9d7df9c9) {
    get bufferSize() {
      return this._bufferSize;
    }
    _initializeDataChannel(dc) {
      super._initializeDataChannel(dc);
      this.dataChannel.binaryType = "arraybuffer";
      this.dataChannel.addEventListener("message", (e) => this._handleDataMessage(e));
    }
    _bufferedSend(msg) {
      if (this._buffering || !this._trySend(msg)) {
        this._buffer.push(msg);
        this._bufferSize = this._buffer.length;
      }
    }
    // Returns true if the send succeeds.
    _trySend(msg) {
      if (!this.open) return false;
      if (this.dataChannel.bufferedAmount > (0, $6366c4ca161bc297$export$d365f7ad9d7df9c9).MAX_BUFFERED_AMOUNT) {
        this._buffering = true;
        setTimeout(() => {
          this._buffering = false;
          this._tryBuffer();
        }, 50);
        return false;
      }
      try {
        this.dataChannel.send(msg);
      } catch (e) {
        (0, $257947e92926277a$export$2e2bcd8739ae039).error(`DC#:${this.connectionId} Error when sending:`, e);
        this._buffering = true;
        this.close();
        return false;
      }
      return true;
    }
    // Try to send the first message in the buffer.
    _tryBuffer() {
      if (!this.open) return;
      if (this._buffer.length === 0) return;
      const msg = this._buffer[0];
      if (this._trySend(msg)) {
        this._buffer.shift();
        this._bufferSize = this._buffer.length;
        this._tryBuffer();
      }
    }
    close(options) {
      if (options?.flush) {
        this.send({
          __peerData: {
            type: "close"
          }
        });
        return;
      }
      this._buffer = [];
      this._bufferSize = 0;
      super.close();
    }
    constructor(...args) {
      super(...args), this._buffer = [], this._bufferSize = 0, this._buffering = false;
    }
  };
  var $9fcfddb3ae148f88$export$f0a5a64d5bb37108 = class extends (0, $a229bedbcaa6ca23$export$ff7c9d4c11d94e8b) {
    close(options) {
      super.close(options);
      this._chunkedData = {};
    }
    constructor(peerId, provider, options) {
      super(peerId, provider, options), this.chunker = new (0, $fcbcc7538a6776d5$export$f1c5f4c9cb95390b)(), this.serialization = (0, $78455e22dea96b8c$export$89f507cf986a947).Binary, this._chunkedData = {};
    }
    // Handles a DataChannel message.
    _handleDataMessage({ data }) {
      const deserializedData = (0, $0cfd7828ad59115f$export$417857010dc9287f)(data);
      const peerData = deserializedData["__peerData"];
      if (peerData) {
        if (peerData.type === "close") {
          this.close();
          return;
        }
        this._handleChunk(deserializedData);
        return;
      }
      this.emit("data", deserializedData);
    }
    _handleChunk(data) {
      const id = data.__peerData;
      const chunkInfo = this._chunkedData[id] || {
        data: [],
        count: 0,
        total: data.total
      };
      chunkInfo.data[data.n] = new Uint8Array(data.data);
      chunkInfo.count++;
      this._chunkedData[id] = chunkInfo;
      if (chunkInfo.total === chunkInfo.count) {
        delete this._chunkedData[id];
        const data2 = (0, $fcbcc7538a6776d5$export$52c89ebcdc4f53f2)(chunkInfo.data);
        this._handleDataMessage({
          data: data2
        });
      }
    }
    _send(data, chunked) {
      const blob = (0, $0cfd7828ad59115f$export$2a703dbb0cb35339)(data);
      if (blob instanceof Promise) return this._send_blob(blob);
      if (!chunked && blob.byteLength > this.chunker.chunkedMTU) {
        this._sendChunks(blob);
        return;
      }
      this._bufferedSend(blob);
    }
    async _send_blob(blobPromise) {
      const blob = await blobPromise;
      if (blob.byteLength > this.chunker.chunkedMTU) {
        this._sendChunks(blob);
        return;
      }
      this._bufferedSend(blob);
    }
    _sendChunks(blob) {
      const blobs = this.chunker.chunk(blob);
      (0, $257947e92926277a$export$2e2bcd8739ae039).log(`DC#${this.connectionId} Try to send ${blobs.length} chunks...`);
      for (const blob2 of blobs) this.send(blob2, true);
    }
  };
  var $bbaee3f15f714663$export$6f88fe47d32c9c94 = class extends (0, $a229bedbcaa6ca23$export$ff7c9d4c11d94e8b) {
    _handleDataMessage({ data }) {
      super.emit("data", data);
    }
    _send(data, _chunked) {
      this._bufferedSend(data);
    }
    constructor(...args) {
      super(...args), this.serialization = (0, $78455e22dea96b8c$export$89f507cf986a947).None;
    }
  };
  var $817f931e3f9096cf$export$48880ac635f47186 = class extends (0, $a229bedbcaa6ca23$export$ff7c9d4c11d94e8b) {
    // Handles a DataChannel message.
    _handleDataMessage({ data }) {
      const deserializedData = this.parse(this.decoder.decode(data));
      const peerData = deserializedData["__peerData"];
      if (peerData && peerData.type === "close") {
        this.close();
        return;
      }
      this.emit("data", deserializedData);
    }
    _send(data, _chunked) {
      const encodedData = this.encoder.encode(this.stringify(data));
      if (encodedData.byteLength >= (0, $4f4134156c446392$export$7debb50ef11d5e0b).chunkedMTU) {
        this.emitError((0, $78455e22dea96b8c$export$49ae800c114df41d).MessageToBig, "Message too big for JSON channel");
        return;
      }
      this._bufferedSend(encodedData);
    }
    constructor(...args) {
      super(...args), this.serialization = (0, $78455e22dea96b8c$export$89f507cf986a947).JSON, this.encoder = new TextEncoder(), this.decoder = new TextDecoder(), this.stringify = JSON.stringify, this.parse = JSON.parse;
    }
  };
  var $416260bce337df90$export$ecd1fc136c422448 = class _$416260bce337df90$export$ecd1fc136c422448 extends (0, $23779d1881157a18$export$6a678e589c8a4542) {
    static #_ = this.DEFAULT_KEY = "peerjs";
    /**
    * The brokering ID of this peer
    *
    * If no ID was specified in {@apilink Peer | the constructor},
    * this will be `undefined` until the {@apilink PeerEvents | `open`} event is emitted.
    */
    get id() {
      return this._id;
    }
    get options() {
      return this._options;
    }
    get open() {
      return this._open;
    }
    /**
    * @internal
    */
    get socket() {
      return this._socket;
    }
    /**
    * A hash of all connections associated with this peer, keyed by the remote peer's ID.
    * @deprecated
    * Return type will change from Object to Map<string,[]>
    */
    get connections() {
      const plainConnections = /* @__PURE__ */ Object.create(null);
      for (const [k, v] of this._connections) plainConnections[k] = v;
      return plainConnections;
    }
    /**
    * true if this peer and all of its connections can no longer be used.
    */
    get destroyed() {
      return this._destroyed;
    }
    /**
    * false if there is an active connection to the PeerServer.
    */
    get disconnected() {
      return this._disconnected;
    }
    constructor(id, options) {
      super(), this._serializers = {
        raw: (0, $bbaee3f15f714663$export$6f88fe47d32c9c94),
        json: (0, $817f931e3f9096cf$export$48880ac635f47186),
        binary: (0, $9fcfddb3ae148f88$export$f0a5a64d5bb37108),
        "binary-utf8": (0, $9fcfddb3ae148f88$export$f0a5a64d5bb37108),
        default: (0, $9fcfddb3ae148f88$export$f0a5a64d5bb37108)
      }, this._id = null, this._lastServerId = null, // States.
      this._destroyed = false, this._disconnected = false, this._open = false, this._connections = /* @__PURE__ */ new Map(), this._lostMessages = /* @__PURE__ */ new Map();
      let userId;
      if (id && id.constructor == Object) options = id;
      else if (id) userId = id.toString();
      options = {
        debug: 0,
        host: (0, $4f4134156c446392$export$7debb50ef11d5e0b).CLOUD_HOST,
        port: (0, $4f4134156c446392$export$7debb50ef11d5e0b).CLOUD_PORT,
        path: "/",
        key: _$416260bce337df90$export$ecd1fc136c422448.DEFAULT_KEY,
        token: (0, $4f4134156c446392$export$7debb50ef11d5e0b).randomToken(),
        config: (0, $4f4134156c446392$export$7debb50ef11d5e0b).defaultConfig,
        referrerPolicy: "strict-origin-when-cross-origin",
        serializers: {},
        ...options
      };
      this._options = options;
      this._serializers = {
        ...this._serializers,
        ...this.options.serializers
      };
      if (this._options.host === "/") this._options.host = window.location.hostname;
      if (this._options.path) {
        if (this._options.path[0] !== "/") this._options.path = "/" + this._options.path;
        if (this._options.path[this._options.path.length - 1] !== "/") this._options.path += "/";
      }
      if (this._options.secure === void 0 && this._options.host !== (0, $4f4134156c446392$export$7debb50ef11d5e0b).CLOUD_HOST) this._options.secure = (0, $4f4134156c446392$export$7debb50ef11d5e0b).isSecure();
      else if (this._options.host == (0, $4f4134156c446392$export$7debb50ef11d5e0b).CLOUD_HOST) this._options.secure = true;
      if (this._options.logFunction) (0, $257947e92926277a$export$2e2bcd8739ae039).setLogFunction(this._options.logFunction);
      (0, $257947e92926277a$export$2e2bcd8739ae039).logLevel = this._options.debug || 0;
      this._api = new (0, $abf266641927cd89$export$2c4e825dc9120f87)(options);
      this._socket = this._createServerConnection();
      if (!(0, $4f4134156c446392$export$7debb50ef11d5e0b).supports.audioVideo && !(0, $4f4134156c446392$export$7debb50ef11d5e0b).supports.data) {
        this._delayedAbort((0, $78455e22dea96b8c$export$9547aaa2e39030ff).BrowserIncompatible, "The current browser does not support WebRTC");
        return;
      }
      if (!!userId && !(0, $4f4134156c446392$export$7debb50ef11d5e0b).validateId(userId)) {
        this._delayedAbort((0, $78455e22dea96b8c$export$9547aaa2e39030ff).InvalidID, `ID "${userId}" is invalid`);
        return;
      }
      if (userId) this._initialize(userId);
      else this._api.retrieveId().then((id2) => this._initialize(id2)).catch((error) => this._abort((0, $78455e22dea96b8c$export$9547aaa2e39030ff).ServerError, error));
    }
    _createServerConnection() {
      const socket = new (0, $8f5bfa60836d261d$export$4798917dbf149b79)(this._options.secure, this._options.host, this._options.port, this._options.path, this._options.key, this._options.pingInterval);
      socket.on((0, $78455e22dea96b8c$export$3b5c4a4b6354f023).Message, (data) => {
        this._handleMessage(data);
      });
      socket.on((0, $78455e22dea96b8c$export$3b5c4a4b6354f023).Error, (error) => {
        this._abort((0, $78455e22dea96b8c$export$9547aaa2e39030ff).SocketError, error);
      });
      socket.on((0, $78455e22dea96b8c$export$3b5c4a4b6354f023).Disconnected, () => {
        if (this.disconnected) return;
        this.emitError((0, $78455e22dea96b8c$export$9547aaa2e39030ff).Network, "Lost connection to server.");
        this.disconnect();
      });
      socket.on((0, $78455e22dea96b8c$export$3b5c4a4b6354f023).Close, () => {
        if (this.disconnected) return;
        this._abort((0, $78455e22dea96b8c$export$9547aaa2e39030ff).SocketClosed, "Underlying socket is already closed.");
      });
      return socket;
    }
    /** Initialize a connection with the server. */
    _initialize(id) {
      this._id = id;
      this.socket.start(id, this._options.token);
    }
    /** Handles messages from the server. */
    _handleMessage(message) {
      const type = message.type;
      const payload = message.payload;
      const peerId = message.src;
      switch (type) {
        case (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Open:
          this._lastServerId = this.id;
          this._open = true;
          this.emit("open", this.id);
          break;
        case (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Error:
          this._abort((0, $78455e22dea96b8c$export$9547aaa2e39030ff).ServerError, payload.msg);
          break;
        case (0, $78455e22dea96b8c$export$adb4a1754da6f10d).IdTaken:
          this._abort((0, $78455e22dea96b8c$export$9547aaa2e39030ff).UnavailableID, `ID "${this.id}" is taken`);
          break;
        case (0, $78455e22dea96b8c$export$adb4a1754da6f10d).InvalidKey:
          this._abort((0, $78455e22dea96b8c$export$9547aaa2e39030ff).InvalidKey, `API KEY "${this._options.key}" is invalid`);
          break;
        case (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Leave:
          (0, $257947e92926277a$export$2e2bcd8739ae039).log(`Received leave message from ${peerId}`);
          this._cleanupPeer(peerId);
          this._connections.delete(peerId);
          break;
        case (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Expire:
          this.emitError((0, $78455e22dea96b8c$export$9547aaa2e39030ff).PeerUnavailable, `Could not connect to peer ${peerId}`);
          break;
        case (0, $78455e22dea96b8c$export$adb4a1754da6f10d).Offer: {
          const connectionId = payload.connectionId;
          let connection = this.getConnection(peerId, connectionId);
          if (connection) {
            connection.close();
            (0, $257947e92926277a$export$2e2bcd8739ae039).warn(`Offer received for existing Connection ID:${connectionId}`);
          }
          if (payload.type === (0, $78455e22dea96b8c$export$3157d57b4135e3bc).Media) {
            const mediaConnection = new (0, $5c1d08c7c57da9a3$export$4a84e95a2324ac29)(peerId, this, {
              connectionId,
              _payload: payload,
              metadata: payload.metadata
            });
            connection = mediaConnection;
            this._addConnection(peerId, connection);
            this.emit("call", mediaConnection);
          } else if (payload.type === (0, $78455e22dea96b8c$export$3157d57b4135e3bc).Data) {
            const dataConnection = new this._serializers[payload.serialization](peerId, this, {
              connectionId,
              _payload: payload,
              metadata: payload.metadata,
              label: payload.label,
              serialization: payload.serialization,
              reliable: payload.reliable
            });
            connection = dataConnection;
            this._addConnection(peerId, connection);
            this.emit("connection", dataConnection);
          } else {
            (0, $257947e92926277a$export$2e2bcd8739ae039).warn(`Received malformed connection type:${payload.type}`);
            return;
          }
          const messages = this._getMessages(connectionId);
          for (const message2 of messages) connection.handleMessage(message2);
          break;
        }
        default: {
          if (!payload) {
            (0, $257947e92926277a$export$2e2bcd8739ae039).warn(`You received a malformed message from ${peerId} of type ${type}`);
            return;
          }
          const connectionId = payload.connectionId;
          const connection = this.getConnection(peerId, connectionId);
          if (connection && connection.peerConnection)
            connection.handleMessage(message);
          else if (connectionId)
            this._storeMessage(connectionId, message);
          else (0, $257947e92926277a$export$2e2bcd8739ae039).warn("You received an unrecognized message:", message);
          break;
        }
      }
    }
    /** Stores messages without a set up connection, to be claimed later. */
    _storeMessage(connectionId, message) {
      if (!this._lostMessages.has(connectionId)) this._lostMessages.set(connectionId, []);
      this._lostMessages.get(connectionId).push(message);
    }
    /**
    * Retrieve messages from lost message store
    * @internal
    */
    //TODO Change it to private
    _getMessages(connectionId) {
      const messages = this._lostMessages.get(connectionId);
      if (messages) {
        this._lostMessages.delete(connectionId);
        return messages;
      }
      return [];
    }
    /**
    * Connects to the remote peer specified by id and returns a data connection.
    * @param peer The brokering ID of the remote peer (their {@apilink Peer.id}).
    * @param options for specifying details about Peer Connection
    */
    connect(peer, options = {}) {
      options = {
        serialization: "default",
        ...options
      };
      if (this.disconnected) {
        (0, $257947e92926277a$export$2e2bcd8739ae039).warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect, or call reconnect on this peer if you believe its ID to still be available.");
        this.emitError((0, $78455e22dea96b8c$export$9547aaa2e39030ff).Disconnected, "Cannot connect to new Peer after disconnecting from server.");
        return;
      }
      const dataConnection = new this._serializers[options.serialization](peer, this, options);
      this._addConnection(peer, dataConnection);
      return dataConnection;
    }
    /**
    * Calls the remote peer specified by id and returns a media connection.
    * @param peer The brokering ID of the remote peer (their peer.id).
    * @param stream The caller's media stream
    * @param options Metadata associated with the connection, passed in by whoever initiated the connection.
    */
    call(peer, stream, options = {}) {
      if (this.disconnected) {
        (0, $257947e92926277a$export$2e2bcd8739ae039).warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect.");
        this.emitError((0, $78455e22dea96b8c$export$9547aaa2e39030ff).Disconnected, "Cannot connect to new Peer after disconnecting from server.");
        return;
      }
      if (!stream) {
        (0, $257947e92926277a$export$2e2bcd8739ae039).error("To call a peer, you must provide a stream from your browser's `getUserMedia`.");
        return;
      }
      const mediaConnection = new (0, $5c1d08c7c57da9a3$export$4a84e95a2324ac29)(peer, this, {
        ...options,
        _stream: stream
      });
      this._addConnection(peer, mediaConnection);
      return mediaConnection;
    }
    /** Add a data/media connection to this peer. */
    _addConnection(peerId, connection) {
      (0, $257947e92926277a$export$2e2bcd8739ae039).log(`add connection ${connection.type}:${connection.connectionId} to peerId:${peerId}`);
      if (!this._connections.has(peerId)) this._connections.set(peerId, []);
      this._connections.get(peerId).push(connection);
    }
    //TODO should be private
    _removeConnection(connection) {
      const connections = this._connections.get(connection.peer);
      if (connections) {
        const index = connections.indexOf(connection);
        if (index !== -1) connections.splice(index, 1);
      }
      this._lostMessages.delete(connection.connectionId);
    }
    /** Retrieve a data/media connection for this peer. */
    getConnection(peerId, connectionId) {
      const connections = this._connections.get(peerId);
      if (!connections) return null;
      for (const connection of connections) {
        if (connection.connectionId === connectionId) return connection;
      }
      return null;
    }
    _delayedAbort(type, message) {
      setTimeout(() => {
        this._abort(type, message);
      }, 0);
    }
    /**
    * Emits an error message and destroys the Peer.
    * The Peer is not destroyed if it's in a disconnected state, in which case
    * it retains its disconnected state and its existing connections.
    */
    _abort(type, message) {
      (0, $257947e92926277a$export$2e2bcd8739ae039).error("Aborting!");
      this.emitError(type, message);
      if (!this._lastServerId) this.destroy();
      else this.disconnect();
    }
    /**
    * Destroys the Peer: closes all active connections as well as the connection
    * to the server.
    *
    * :::caution
    * This cannot be undone; the respective peer object will no longer be able
    * to create or receive any connections, its ID will be forfeited on the server,
    * and all of its data and media connections will be closed.
    * :::
    */
    destroy() {
      if (this.destroyed) return;
      (0, $257947e92926277a$export$2e2bcd8739ae039).log(`Destroy peer with ID:${this.id}`);
      this.disconnect();
      this._cleanup();
      this._destroyed = true;
      this.emit("close");
    }
    /** Disconnects every connection on this peer. */
    _cleanup() {
      for (const peerId of this._connections.keys()) {
        this._cleanupPeer(peerId);
        this._connections.delete(peerId);
      }
      this.socket.removeAllListeners();
    }
    /** Closes all connections to this peer. */
    _cleanupPeer(peerId) {
      const connections = this._connections.get(peerId);
      if (!connections) return;
      for (const connection of connections) connection.close();
    }
    /**
    * Disconnects the Peer's connection to the PeerServer. Does not close any
    *  active connections.
    * Warning: The peer can no longer create or accept connections after being
    *  disconnected. It also cannot reconnect to the server.
    */
    disconnect() {
      if (this.disconnected) return;
      const currentId = this.id;
      (0, $257947e92926277a$export$2e2bcd8739ae039).log(`Disconnect peer with ID:${currentId}`);
      this._disconnected = true;
      this._open = false;
      this.socket.close();
      this._lastServerId = currentId;
      this._id = null;
      this.emit("disconnected", currentId);
    }
    /** Attempts to reconnect with the same ID.
    *
    * Only {@apilink Peer.disconnect | disconnected peers} can be reconnected.
    * Destroyed peers cannot be reconnected.
    * If the connection fails (as an example, if the peer's old ID is now taken),
    * the peer's existing connections will not close, but any associated errors events will fire.
    */
    reconnect() {
      if (this.disconnected && !this.destroyed) {
        (0, $257947e92926277a$export$2e2bcd8739ae039).log(`Attempting reconnection to server with ID ${this._lastServerId}`);
        this._disconnected = false;
        this._initialize(this._lastServerId);
      } else if (this.destroyed) throw new Error("This peer cannot reconnect to the server. It has already been destroyed.");
      else if (!this.disconnected && !this.open)
        (0, $257947e92926277a$export$2e2bcd8739ae039).error("In a hurry? We're still trying to make the initial connection!");
      else throw new Error(`Peer ${this.id} cannot reconnect because it is not disconnected from the server!`);
    }
    /**
    * Get a list of available peer IDs. If you're running your own server, you'll
    * want to set allow_discovery: true in the PeerServer options. If you're using
    * the cloud server, email team@peerjs.com to get the functionality enabled for
    * your key.
    */
    listAllPeers(cb = (_) => {
    }) {
      this._api.listAllPeers().then((peers) => cb(peers)).catch((error) => this._abort((0, $78455e22dea96b8c$export$9547aaa2e39030ff).ServerError, error));
    }
  };

  // src/net.ts
  var PROTO = 1;
  var PREFIX = "woodentower-";
  var ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var MAX = 8;
  var cleanCode = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  var cleanName = (s) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, 14) || "Pemain";
  var num = (v, lo, hi, d = 0) => typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d;
  var r3 = (v) => Math.round(v * 1e3) / 1e3;
  var SFX = ["knock", "tap", "place", "dice", "collapse", "creak", "think"];
  var Online = class {
    constructor(game) {
      this.game = game;
      for (const n of SFX) {
        const audio = game.audio, orig = audio[n].bind(audio);
        audio[n] = (...a) => {
          orig(...a);
          if (this.role === "host" && this.lobby.playing) this.all({ t: "sfx", n, a });
        };
      }
      this.backgroundTicker();
      window.addEventListener("pagehide", () => this.leave());
    }
    game;
    role = null;
    code = "";
    me = "host";
    lobby = this.emptyLobby();
    onUpdate = () => {
    };
    onStart = () => {
    };
    onLobby = () => {
    };
    onClosed = () => {
    };
    onNotice = () => {
    };
    peer = null;
    pass = "";
    conns = /* @__PURE__ */ new Map();
    // host: key -> koneksi tamu
    link = null;
    // tamu: koneksi ke host
    nextKey = 1;
    emptyLobby() {
      return { seats: [], mode: "classic", turnTimer: 90, locked: false, hasPass: false, playing: false };
    }
    options() {
      return window.WT_PEER || {};
    }
    open(id) {
      return new Promise((ok, fail) => {
        const peer = id ? new $416260bce337df90$export$ecd1fc136c422448(id, this.options()) : new $416260bce337df90$export$ecd1fc136c422448(this.options());
        const timer = setTimeout(() => {
          peer.destroy();
          fail(new Error("network"));
        }, 12e3);
        peer.on("open", () => {
          clearTimeout(timer);
          ok(peer);
        });
        peer.on("error", (e) => {
          clearTimeout(timer);
          if (!peer.open) {
            peer.destroy();
            fail(e);
          }
        });
        peer.on("disconnected", () => setTimeout(() => {
          if (!peer.destroyed) peer.reconnect();
        }, 1500));
      });
    }
    explain(e) {
      return e?.type === "peer-unavailable" ? "Room tidak ditemukan. Cek lagi kodenya, dan pastikan host masih membuka game." : e?.type === "browser-incompatible" ? "Browser ini tidak mendukung multiplayer. Coba Chrome, Edge, Firefox, atau Safari terbaru." : "Tidak bisa tersambung. Cek internetmu. Di dalam pratinjau Claude koneksi ini diblokir: buka versi web yang sudah di-publish.";
    }
    // ───── host ─────
    async host(name, pass) {
      this.leave();
      for (let i = 0; i < 4; i++) {
        const code = Array.from(crypto.getRandomValues(new Uint32Array(6)), (n) => ALPHA[n % ALPHA.length]).join("");
        try {
          this.peer = await this.open(PREFIX + code);
          this.role = "host";
          this.code = code;
          this.me = "host";
          this.pass = pass.slice(0, 20);
          this.lobby = { ...this.emptyLobby(), hasPass: !!this.pass, seats: [{ key: "host", name: cleanName(name), isBot: false, difficulty: "normal" }] };
          this.peer.on("connection", (c) => this.accept(c));
          return "";
        } catch (e) {
          if (e?.type !== "unavailable-id") return this.explain(e);
        }
      }
      return "Gagal membuat kode room. Coba sekali lagi.";
    }
    accept(c) {
      let key = "";
      const reject = (why) => {
        c.send({ t: "reject", why });
        setTimeout(() => c.close(), 400);
      };
      const idle = setTimeout(() => {
        if (!key) c.close();
      }, 1e4);
      c.on("data", (m) => {
        if (!m || typeof m !== "object") return;
        if (key) this.heard.set(key, performance.now());
        if (!key) {
          if (m.t !== "join") return;
          clearTimeout(idle);
          if (m.v !== PROTO) return reject("Versi game berbeda. Muat ulang halamannya.");
          if (this.lobby.locked) return reject("Room ini sedang dikunci oleh host.");
          if (this.pass && m.pass !== this.pass) return reject("Password room salah.");
          if (this.lobby.playing) return reject("Pertandingan sedang berjalan. Tunggu sampai selesai.");
          if (this.lobby.seats.length >= MAX) return reject("Room sudah penuh (8 pemain).");
          key = "p" + this.nextKey++;
          let name = cleanName(m.name), k = 2;
          const base = name;
          while (this.lobby.seats.some((s) => s.name.toLowerCase() === name.toLowerCase())) name = `${base} ${k++}`;
          this.conns.set(key, c);
          this.heard.set(key, performance.now());
          this.lobby.seats.push({ key, name, isBot: false, difficulty: "normal" });
          c.send({ t: "welcome", key });
          this.publish();
          this.onNotice(`${name} masuk room`);
        } else if (m.t === "act") this.act(key, m);
      });
      const gone = () => {
        clearTimeout(idle);
        if (key) this.drop(key);
      };
      c.on("close", gone);
      c.on("error", gone);
      c.on("iceStateChanged", (s) => {
        if (s === "failed" || s === "disconnected" || s === "closed") setTimeout(() => {
          const st = c.peerConnection?.iceConnectionState;
          if (st !== "connected" && st !== "completed") gone();
        }, 6e3);
      });
    }
    drop(key) {
      const c = this.conns.get(key);
      if (!c) return;
      this.conns.delete(key);
      c.close();
      const seat2 = this.lobby.seats.find((s) => s.key === key);
      if (!seat2) return;
      this.lobby.seats = this.lobby.seats.filter((s) => s !== seat2);
      if (this.lobby.playing) this.game.toBot(key);
      this.onNotice(`${seat2.name} keluar${this.lobby.playing ? ", diganti bot" : ""}`);
      this.publish();
    }
    kick(key) {
      const c = this.conns.get(key);
      if (c) {
        c.send({ t: "reject", why: "Kamu dikeluarkan dari room oleh host." });
        setTimeout(() => this.drop(key), 250);
      } else {
        this.lobby.seats = this.lobby.seats.filter((s) => s.key !== key || s.key === "host");
        this.publish();
      }
    }
    setLock(on2) {
      this.lobby.locked = on2;
      this.publish();
    }
    setMode(m) {
      this.lobby.mode = m;
      this.publish();
    }
    setTimer(t) {
      this.lobby.turnTimer = t;
      this.publish();
    }
    addBot() {
      if (this.lobby.seats.length >= MAX) return;
      const name = BOT_NAMES.find((n) => !this.lobby.seats.some((s) => s.name === n)) || "Bot";
      this.lobby.seats.push({ key: "b" + this.nextKey++, name, isBot: true, difficulty: "normal" });
      this.publish();
    }
    cycleBot(key) {
      const s = this.lobby.seats.find((x) => x.key === key && x.isBot);
      if (s) {
        s.difficulty = s.difficulty === "easy" ? "normal" : s.difficulty === "normal" ? "hard" : "easy";
        this.publish();
      }
    }
    publish() {
      this.all({ t: "lobby", lobby: this.lobby });
      this.onUpdate();
    }
    all(m) {
      for (const c of this.conns.values()) if (c.open) c.send(m);
    }
    start() {
      if (this.role !== "host" || this.lobby.seats.length < 2) return;
      const g = this.game, config = { mode: this.lobby.mode, turnTimer: this.lobby.turnTimer, players: this.lobby.seats.map((s) => ({ ...s })) };
      this.lobby.playing = true;
      this.publish();
      g.localSeat = 0;
      g.start(config);
      const heights = g.bm.blocks.map((b) => r3(b.mesh.scaling.y * b.height));
      for (const [key, c] of this.conns) c.send({ t: "start", config, heights, seat: config.players.findIndex((p) => p.key === key) });
      this.sent = [];
      this.lastState = "";
      this.sendTimer = 0;
      this.onStart();
    }
    backToLobby() {
      if (this.role !== "host") return;
      this.lobby.playing = false;
      this.game.showcase();
      this.publish();
      this.all({ t: "back" });
      this.onLobby();
    }
    /** Aksi dari tamu: hanya berlaku pada gilirannya sendiri, dan tetap lewat aturan yang sama. */
    act(key, m) {
      const g = this.game;
      if (!this.lobby.playing || !g.humanTurn || g.turns.current.key !== key) return;
      const block = () => Number.isInteger(m.id) ? g.bm.blocks[m.id] : void 0;
      if (m.k === "grab") {
        const b = block();
        if (b && !g.canPick(b)) {
          if (g.ctl.block && g.ctl.block !== b) g.ctl.clear();
          g.grab(b);
        }
      } else if (m.k === "target") {
        if (g.phase === "pull" && g.ctl.mode === "axis") {
          g.ctl.target = num(m.x, -3.3, 3.3, g.ctl.target);
          g.ctl.maxSpeed = num(m.s, 0.5, HUMAN_PULL_SPEED, HUMAN_PULL_SPEED);
        }
      } else if (m.k === "carry") {
        if (g.phase !== "place" || !g.ctl.block || !Array.isArray(m.p)) return;
        g.ctl.carry(new BABYLON.Vector3(num(m.p[0], -9, 9), num(m.p[1], 0.3, g.bm.topY() + 5, 1), num(m.p[2], -9, 9)), num(m.yaw, -7, 7), num(m.s, 1, 7, 7));
      } else if (m.k === "letgo") g.letGo();
      else if (m.k === "cancel") g.cancelPick();
      else if (m.k === "flick") {
        const b = block();
        if (b) g.flick(b, m.dir === -1 ? -1 : 1, num(m.pw, 0, 1));
      } else if (m.k === "place") g.placeAt(num(m.i, 0, 2) | 0);
      else if (m.k === "roll") g.humanRoll();
    }
    sent = [];
    lastState = "";
    sendTimer = 0;
    state() {
      const g = this.game, t = g.turns, c = g.ctl, v = (p) => p ? [r3(p.x), r3(p.y), r3(p.z)] : null;
      return {
        phase: g.phase,
        msg: g.message,
        think: g.thinking,
        index: t.index,
        turnNo: t.turnNo,
        hist: t.history.length,
        last: t.lastSuccess,
        players: t.players.map((p) => [p.name, p.isBot, p.difficulty, p.blocksPlaced, p.turns, r3(p.totalTime)]),
        time: Math.ceil(g.timeLeft),
        targets: g.targets,
        committed: g.committed,
        hi: g.highlightId,
        tension: g.tensionNow,
        drag: r3(g.dragged()),
        shake: r3(g.camera.shake),
        ctl: c.block ? { id: c.block.id, mode: c.mode, home: v(c.home), axis: v(c.axis), yaw: r3(c.homeYaw) } : null,
        slots: g.phase === "place" ? g.slots.map((s) => ({ level: s.level, slot: s.slot, pos: v(s.pos), yaw: r3(s.yaw) })) : [],
        layers: g.bm.layers,
        loose: g.bm.blocks.filter((b) => b.loose).map((b) => b.id),
        dice: g.dice.values,
        weather: g.env.scenery.weather.kind,
        result: g.result
      };
    }
    /** Dipanggil host setiap frame: kirim balok yang berubah dan keadaan permainan, maksimal 20x per detik. */
    hostSync(dt) {
      if (this.role !== "host" || !this.lobby.playing || !this.conns.size || (this.sendTimer -= dt) > 0) return;
      this.sendTimer = 0.05;
      for (const c of this.conns.values()) if ((c.dataChannel?.bufferedAmount ?? 0) > 2e5) return;
      const moved = [];
      for (const b of this.game.bm.blocks) {
        const p = b.mesh.position, q = b.mesh.rotationQuaternion, now = [b.id, r3(p.x), r3(p.y), r3(p.z), r3(q.x), r3(q.y), r3(q.z), r3(q.w)], old = this.sent[b.id];
        if (!old || now.some((x, i) => Math.abs(x - old[i]) > 2e-3)) {
          this.sent[b.id] = now;
          moved.push(now);
        }
      }
      const s = this.state(), text = JSON.stringify(s);
      if (moved.length || text !== this.lastState) {
        this.lastState = text;
        this.all({ t: "snap", b: moved, s });
      }
    }
    /** Tab host yang tersembunyi tidak mendapat frame animasi; jam di worker menjaga permainan tetap berjalan. */
    backgroundTicker() {
      let last = performance.now();
      const run = () => {
        const now = performance.now(), dt = Math.min(0.25, (now - last) / 1e3);
        last = now;
        if (document.hidden && this.role === "host" && this.lobby.playing) {
          this.game.advance(dt);
          this.hostSync(dt);
        }
        this.heartbeat(now);
      };
      try {
        new Worker(URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),50)"], { type: "text/javascript" }))).onmessage = run;
      } catch {
        setInterval(run, 100);
      }
    }
    /** Denyut tiap 2 detik: kalau lawan bicara lama tidak terdengar, anggap terputus (browser yang ditutup sering tidak pamit). */
    beat = 0;
    heard = /* @__PURE__ */ new Map();
    heartbeat(now) {
      if (!this.role || now - this.beat < 2e3) return;
      const stalled = this.beat && now - this.beat > 6e3;
      this.beat = now;
      if (stalled) {
        for (const k of this.heard.keys()) this.heard.set(k, now);
        return;
      }
      if (this.role === "host") {
        this.all({ t: "ping" });
        for (const key of [...this.conns.keys()]) if (now - (this.heard.get(key) ?? now) > 3e4) this.drop(key);
      } else {
        if (this.link?.open) this.link.send({ t: "ping" });
        if (now - (this.heard.get("host") ?? now) > 14e3) this.closed("Sambungan ke host terputus.");
      }
    }
    // ───── tamu ─────
    async join(code, name, pass) {
      this.leave();
      try {
        this.peer = await this.open();
      } catch (e) {
        return this.explain(e);
      }
      const peer = this.peer;
      return new Promise((done) => {
        let settled = false;
        const finish = (err) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          if (err) this.leave();
          done(err);
        };
        const timer = setTimeout(() => finish("Host tidak menjawab. Bisa jadi jaringanmu memblokir koneksi langsung; coba Wi-Fi atau jaringan lain."), 15e3);
        peer.on("error", (e) => finish(this.explain(e)));
        const c = this.link = peer.connect(PREFIX + code, { reliable: true, serialization: "json" });
        c.on("open", () => c.send({ t: "join", v: PROTO, name: cleanName(name), pass }));
        c.on("data", (m) => {
          if (this.link !== c || !m) return;
          this.heard.set("host", performance.now());
          if (m.t === "welcome") {
            this.role = "guest";
            this.code = code;
            this.me = m.key;
            this.lobby = this.emptyLobby();
            finish("");
          } else if (m.t === "reject") {
            if (settled) this.closed(m.why);
            else finish(m.why);
          } else this.receive(m);
        });
        const lost = () => {
          if (this.link !== c) return;
          if (settled) this.closed("Sambungan ke host terputus.");
          else finish("Sambungan ke host terputus.");
        };
        c.on("close", lost);
        c.on("error", lost);
      });
    }
    closed(why) {
      if (!this.role) return;
      this.leave();
      this.onClosed(why);
    }
    goal = [];
    receive(m) {
      const g = this.game;
      if (m.t === "lobby") {
        this.lobby = m.lobby;
        this.onUpdate();
      } else if (m.t === "start") {
        g.localSeat = m.seat;
        this.goal = [];
        this.sentAct = "";
        g.holding = false;
        g.startRemote(m.config, m.heights);
        this.onStart();
      } else if (m.t === "back") {
        this.lobby.playing = false;
        g.showcase();
        this.onLobby();
      } else if (m.t === "sfx" && SFX.includes(m.n)) g.audio[m.n](...m.a);
      else if (m.t === "snap" && !g.inMenu) {
        for (const b of m.b) this.goal[b[0]] = b;
        g.applyState(m.s);
      }
    }
    sentAct = "";
    actTimer = 0;
    /** Tamu: haluskan gerak balok, lalu kirim arah tarikan/bawaan yang sedang dikendalikan. */
    guestFrame(dt) {
      const g = this.game, k = 1 - Math.exp(-dt * 22);
      for (const b of g.bm.blocks) {
        const t = this.goal[b.id];
        if (!t) continue;
        const far = Math.abs(t[1] - b.mesh.position.x) + Math.abs(t[2] - b.mesh.position.y) + Math.abs(t[3] - b.mesh.position.z) > 6;
        BABYLON.Vector3.LerpToRef(b.mesh.position, new BABYLON.Vector3(t[1], t[2], t[3]), far ? 1 : k, b.mesh.position);
        BABYLON.Quaternion.SlerpToRef(b.mesh.rotationQuaternion, new BABYLON.Quaternion(t[4], t[5], t[6], t[7]).normalize(), far ? 1 : k, b.mesh.rotationQuaternion);
      }
      if ((this.actTimer -= dt) > 0 || !g.myTurn || !g.holding) return;
      const c = g.ctl;
      const act = c.mode === "axis" ? { k: "target", x: r3(c.target), s: c.maxSpeed } : c.mode === "free" && c.goal ? { k: "carry", p: [r3(c.goal.x), r3(c.goal.y), r3(c.goal.z)], yaw: r3(c.goalYaw), s: c.maxSpeed } : null;
      const text = JSON.stringify(act);
      if (act && text !== this.sentAct) {
        this.sentAct = text;
        this.send(act);
        this.actTimer = 0.04;
      }
    }
    send(a) {
      if (this.link?.open) this.link.send({ t: "act", ...a });
      if (a.k !== "target" && a.k !== "carry") this.sentAct = "";
    }
    leave() {
      const peer = this.peer, was = this.role;
      this.role = null;
      this.peer = null;
      this.link = null;
      this.conns.clear();
      this.code = "";
      this.pass = "";
      this.lobby = this.emptyLobby();
      this.heard.clear();
      this.beat = 0;
      if (peer) setTimeout(() => peer.destroy(), 50);
      if (was) this.game.env.scenery.weather.set(this.game.settings.weather);
    }
  };

  // src/ui.ts
  var esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  var DIFFS = ["easy", "normal", "hard"];
  var PATHS = {
    pause: "M9 5v14M15 5v14",
    close: "M6 6l12 12M18 6L6 18",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    center: "M12 3v4M12 17v4M3 12h4M17 12h4M12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5",
    gear: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5",
    cam: "M4 8h3l2-3h6l2 3h3v11H4zM12 10a3 3 0 100 6 3 3 0 000-6",
    hand: "M9 11V5a1.5 1.5 0 013 0v5V4a1.5 1.5 0 013 0v7V6.5a1.5 1.5 0 013 0V14c0 4-2.5 7-6 7s-5-2-7-6l-1-3c1-1.5 2.5-1 4 1z",
    image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01",
    eye: "M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5",
    sound: "M4 10v4h4l5 4V6L8 10H4zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11",
    mute: "M4 10v4h4l5 4V6L8 10H4zM17 9.5l5 5M22 9.5l-5 5",
    left: "M9 7L4 12l5 5M4 12h11a5 5 0 015 5",
    right: "M15 7l5 5-5 5M20 12H9a5 5 0 00-5 5"
  };
  var icon = (n) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;
  function defaultConfig() {
    return { mode: "classic", turnTimer: 90, players: [{ name: "Kamu", isBot: false, difficulty: "normal" }, { name: BOT_NAMES[0], isBot: true, difficulty: "normal" }] };
  }
  function loadConfig() {
    try {
      const c = JSON.parse(localStorage.getItem("wt-config") || "null");
      if (c?.players?.length >= 2 && c.players.filter((p) => !p.isBot).length === 1) return c;
    } catch {
    }
    return defaultConfig();
  }
  var UIManager = class {
    constructor(game, input) {
      this.game = game;
      this.input = input;
      document.addEventListener("click", (e) => {
        const el = e.target.closest("[data-a]");
        if (!el || el.hasAttribute("disabled")) return;
        game.audio.unlock();
        game.audio.knock(0.15);
        this.action(el.dataset.a, el.dataset.v ?? "");
      });
      document.addEventListener("input", (e) => this.onInput(e.target));
      document.addEventListener("change", (e) => this.onInput(e.target));
      document.addEventListener("pointerdown", (e) => {
        const b = e.target.closest("[data-hold]");
        if (b) {
          game.audio.unlock();
          input.setHold(+b.dataset.hold);
        }
      });
      for (const t of ["pointerup", "pointercancel"]) document.addEventListener(t, () => {
        if (input.hold && !this.keyHeld) input.setHold(0);
      });
      window.addEventListener("keydown", (e) => {
        const id = e.target.id;
        if (e.key === "Enter" && this.screen === "multi" && id.startsWith("mp-")) {
          void this.connect(id === "mp-host-pass" ? "create" : "join");
          return;
        }
        if (e.key !== "Escape") return;
        if (this.screen === "lobby") return;
        if (!this.game.inMenu && this.screen === "game") this.show("pause");
        else if (this.screen === "pause") this.show("game");
        else if (this.stack.length) this.back();
      });
      game.onChange = () => this.sync();
      input.onTool = () => {
        this.lastHud = "";
        this.sync();
      };
      const net = game.net = new Online(game);
      net.onUpdate = () => {
        if (this.screen === "lobby") this.rerender();
      };
      net.onStart = () => {
        this.stack = [];
        this.show("game");
      };
      net.onLobby = () => {
        this.stack = [];
        this.show("lobby");
      };
      net.onClosed = (why) => {
        if (!game.inMenu) game.showcase();
        this.stack = ["menu"];
        this.netError = why;
        this.show("multi");
      };
      net.onNotice = (text) => this.notice(text);
      this.joinCode = cleanCode(new URLSearchParams(location.search).get("room") || "");
      this.show("menu");
      if (this.joinCode) this.show("multi", true);
      setInterval(() => this.sync(), 120);
    }
    game;
    input;
    config = loadConfig();
    screen = "menu";
    stack = [];
    $ = (id) => document.getElementById(id);
    lastHud = "";
    keyHeld = false;
    netError = "";
    joinCode = "";
    busy = false;
    joinPass = "";
    hostPass = "";
    nick = (() => {
      try {
        return localStorage.getItem("wt-nick") || "";
      } catch {
        return "";
      }
    })();
    notice(text) {
      const t = this.$("toast");
      t.textContent = text;
      t.style.left = "50%";
      t.style.top = "118px";
      t.style.transform = "translateX(-50%)";
      t.hidden = false;
      clearTimeout(t.h);
      t.h = setTimeout(() => {
        t.hidden = true;
        t.style.transform = "";
      }, 2600);
    }
    show(name, push = false) {
      if (push) this.stack.push(this.screen);
      this.screen = name;
      this.lastHud = "";
      const g = this.game;
      g.paused = !g.inMenu && !g.online && name !== "game" && name !== "result";
      if (name !== "game" && !g.inMenu) {
        g.audio.friction(0);
        if (g.myTurn) {
          this.input.hold = 0;
          if (g.ctl.mode !== "none") g.letGo();
        }
      }
      const o = this.$("overlay");
      o.className = name === "game" ? "hidden" : name === "menu" ? "menu" : ["settings", "pause", "confirm", "multi", "lobby"].includes(name) ? `modal card ${name}` : "modal";
      o.innerHTML = name === "game" ? "" : this["v_" + name]();
      this.$("hud").hidden = g.inMenu || name === "result";
      this.sync();
    }
    back() {
      this.show(this.stack.pop() || "menu");
    }
    // ───── layar ─────
    panel(title, body, foot = '<button data-a="back">Kembali</button>', wide = false) {
      return `<section class="sheet ${wide ? "wide" : ""}"><header><h2>${title}</h2></header><div class="body">${body}</div><footer class="foot">${foot}</footer></section>`;
    }
    v_menu() {
      const blk = (attrs, title, note, cls = "") => `<button class="blk ${cls}" ${attrs}><span>${title}</span><small>${note}</small></button>`;
      return `<nav class="mainmenu"><h1>Wooden<br>Tower<i>Online</i></h1>
      <div class="stack">
      ${blk('data-a="play"', "Play", "Langsung main", "go")}
      ${blk('data-a="open" data-v="setup"', "Single Player", "Pilih mode dan lawan")}
      ${blk('data-a="open" data-v="multi"', "Multiplayer", "Main bareng teman")}
      ${blk('data-a="open" data-v="how"', "How to Play", "Aturan dan kontrol")}
      ${blk('data-a="open" data-v="settings"', "Settings", "Suara, kamera, grafis")}
      ${blk('data-a="open" data-v="about"', "About", "Tentang dan kredit")}
      </div></nav>`;
    }
    v_multi() {
      const nick = `<label class="input"><span>Nama kamu</span><input id="mp-name" maxlength="14" value="${esc(this.nick)}" placeholder="Nama panggilan" autocomplete="nickname"></label>`;
      return this.panel("Multiplayer", `${nick}
      ${this.netError ? `<p class="error" role="alert">${esc(this.netError)}</p>` : ""}
      <div class="group"><h3>Gabung room teman</h3>
        <label class="input"><span>Kode room</span><input id="mp-code" class="code" maxlength="6" value="${esc(this.joinCode)}" placeholder="ABC234" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>
        <label class="input"><span>Password (kalau ada)</span><input id="mp-join-pass" maxlength="20" type="password" autocomplete="off" value="${esc(this.joinPass)}"></label>
        <button class="primary block" data-a="join" ${this.busy ? "disabled" : ""}>${this.busy ? "Menyambungkan…" : "Gabung"}</button></div>
      <div class="group"><h3>Buat room baru</h3>
        <label class="input"><span>Password (boleh kosong)</span><input id="mp-host-pass" maxlength="20" autocomplete="off" placeholder="Tanpa password" value="${esc(this.hostPass)}"></label>
        <button class="block" data-a="create" ${this.busy ? "disabled" : ""}>Buat room</button></div>`);
    }
    v_lobby() {
      const net = this.game.net, l = net.lobby, host = net.role === "host";
      const rows = l.seats.map((s, i) => `<li><span class="seat">${i + 1}</span><b>${esc(s.name)}${s.key === net.me ? " <small>(kamu)</small>" : ""}</b>
      ${s.isBot ? host ? `<button data-a="botdiff" data-v="${s.key}" title="Ganti kesulitan">Bot ${BOT[s.difficulty].label}</button>` : `<small>Bot ${BOT[s.difficulty].label}</small>` : `<small>${s.key === "host" ? "Host" : "Pemain"}</small>`}
      ${host && s.key !== "host" ? `<button class="ghost" data-a="kick" data-v="${s.key}" aria-label="Keluarkan ${esc(s.name)}">${icon("close")}</button>` : ""}</li>`).join("");
      const opts = host ? `<div class="group">
        ${this.choice("mpmode", "Mode", l.mode, [["classic", "Classic"], ["number", "Number Challenge"]])}
        ${this.choice("mptimer", "Waktu per giliran", String(l.turnTimer), [["0", "Bebas"], ["30", "30 d"], ["60", "60 d"], ["90", "90 d"], ["120", "120 d"]])}</div>` : `<p class="hint">${l.mode === "number" ? "Number Challenge" : "Classic Mode"}, ${l.turnTimer ? l.turnTimer + " detik per giliran" : "tanpa batas waktu"}. Menunggu host memulai.</p>`;
      return this.panel(
        "Room",
        `
      <div class="roomcode"><small>Kode room${l.locked ? ", dikunci" : ""}${l.hasPass ? ", pakai password" : ""}</small><b>${net.code}</b>
        <div><button data-a="copycode">Salin kode</button><button data-a="copylink">Salin link undangan</button></div></div>
      ${host ? `<div class="group"><label class="switch"><span>Kunci room<small>Selama dikunci, tidak ada yang bisa masuk.</small></span><input type="checkbox" data-lock ${l.locked ? "checked" : ""}></label></div>` : ""}
      <ol class="roster">${rows}</ol>
      ${host ? `<button class="block" data-a="addbot" ${l.seats.length >= 8 ? "disabled" : ""}>Tambah bot</button>` : ""}
      ${opts}`,
        `<button class="ghost" data-a="leave">${host ? "Tutup room" : "Keluar room"}</button>${host ? `<button class="primary" data-a="mpstart" ${l.seats.length < 2 ? "disabled" : ""}>${l.seats.length < 2 ? "Tunggu pemain lain" : "Mulai bermain"}</button>` : ""}`
      );
    }
    async connect(kind) {
      if (this.busy) return;
      const val = (id) => document.getElementById(id)?.value ?? "";
      const name = val("mp-name").trim(), code = cleanCode(val("mp-code")), pass = val(kind === "join" ? "mp-join-pass" : "mp-host-pass");
      this.nick = name;
      this.joinCode = code;
      try {
        localStorage.setItem("wt-nick", name);
      } catch {
      }
      this.netError = !name ? "Isi nama kamu dulu." : kind === "join" && code.length !== 6 ? "Kode room terdiri dari 6 huruf atau angka." : "";
      if (this.netError) {
        this.rerender();
        return;
      }
      this.busy = true;
      this.rerender();
      const net = this.game.net, err = kind === "create" ? await net.host(name, pass) : await net.join(code, name, pass);
      this.busy = false;
      if (this.screen !== "multi") {
        net.leave();
        return;
      }
      this.netError = err;
      if (err) this.rerender();
      else {
        this.stack = ["menu"];
        this.show(net.lobby.playing ? "game" : "lobby");
      }
    }
    copy(text) {
      const fail = () => this.notice("Tidak bisa menyalin otomatis: " + text);
      try {
        navigator.clipboard.writeText(text).then(() => this.notice("Tersalin"), fail);
      } catch {
        fail();
      }
    }
    v_about() {
      return this.panel("About", `<p><b>Wooden Tower Online</b>: menara 54 balok dengan fisika Havok, dirender dengan Babylon.js. Setiap balok adalah benda fisik tersendiri, dan manusia maupun bot menggerakkannya dengan cara yang sama.</p><h3>Suasana</h3><p>Kafe buku di tepi jalan dengan bel pintu, pengunjung yang memesan di kasir, dan warga kafe 3D yang ikut tegang saat menara goyang. Karakternya dibuat ulang dalam 3D dari gambar yang kamu kirim.</p><h3>Musik</h3><p>${TRACKS.map((t) => t.title).join(", ")} oleh HoliznaCC0, dirilis ke domain publik (CC0 1.0), dari Free Music Archive.</p>`);
    }
    v_how() {
      const ex = 12;
      return this.panel("How to Play", `
    <h3>Classic Mode</h3><p>54 balok, 18 lantai. Bergiliran mengambil satu balok lalu menaruhnya di puncak. Kalah hanya kalau menara benar-benar ambruk berantakan. Balok yang bergeser, miring, atau satu-dua yang tercecer masih aman.</p>
    <h3>Mengambil balok</h3><p>Balok di lantai lengkap teratas dan di atasnya <b>tidak boleh</b> diambil. Arahkan kursor: hijau = boleh, merah = tidak.</p>
    <ul><li><b>Mouse Drag:</b> tahan balok lalu tarik searah panjangnya. Untuk balok yang ujungnya menghadapmu, seret ke bawah (menarik) atau ke atas (mendorong). Lepas kapan saja; fisika mengambil alih.</li>
    <li><b>Click Controls:</b> klik balok, tahan tombol arah (atau tombol panah), lalu Lepaskan.</li></ul>
    <p>Balok di tengah lantai atau yang longgar biasanya paling mudah. Kalau menara ikut terseret, berhenti dan coba balok lain. Setelah ditarik cukup jauh, kamu wajib menyelesaikan balok itu.</p>
    <h3>Menyentil balok</h3><p>Pilih alat <b>Sentil</b> (atau tombol F), tekan ujung balok, lalu lepas. Balok langsung mental keluar, menjauh dari ujung yang kamu tekan. Tahan lebih lama supaya terlempar lebih jauh. Hati-hati: kalau balok itu satu-satunya penyangga, menara tetap roboh.</p>
    <h3>Meletakkan balok</h3><p>Setelah bebas, pilih slot bercahaya (klik, tombol 1–3), atau pada Mouse Drag: seret balok ke slot lalu lepas. Lantai puncak harus diisi penuh sebelum lantai baru dimulai.</p>
    <h3>Aturan giliran</h3><p>Giliran selesai setelah menara tenang. Jika waktu giliran habis, sistem mengambil dan meletakkan balok untukmu secara acak (cara main bot Easy).</p>
    <h3>Number Challenge (aturan demo)</h3><p>Lempar <b>${DICE_RULE.count} dadu</b> dan jumlahkan (S). Targetnya balok bernomor <b>${DICE_RULE.offsets.map((o) => "S" + (o < 0 ? o : "+" + o)).join(", ")}</b> (yang berada di 1–54). Contoh S = ${ex}: balok ${DICE_RULE.targets(ex).join(", ")}. Pilih salah satu target yang legal. Jika tidak ada, lempar ulang. Nomor ada di kedua ujung balok; awalnya 1 di puncak dan 54 di dasar.</p>
    <h3>Multiplayer</h3><p>Satu orang membuat room lalu membagikan kode atau link undangan. Sampai 8 pemain, sisanya bisa diisi bot. Host bisa mengunci room, memberi password, dan mengeluarkan pemain. Perangkat host menjalankan permainannya, jadi host harus tetap membuka game sampai selesai.</p>
    <h3>Sistem bot</h3><p><b>Easy</b>: memilih santai dan kadang ceroboh. <b>Normal</b>: membaca pola penyangga dan pusat massa. <b>Hard</b>: juga mensimulasikan akibatnya di dunia fisika terpisah dan menyisakan sedikit pilihan aman untuk lawan. Bot tidak bisa melihat toleransi ukuran balok yang tersembunyi.</p>
    <h3>Hasil</h3><p>Penjatuh menara kalah. Juara adalah pemain terakhir yang berhasil; sisanya diurutkan menurut jumlah balok yang berhasil.</p>
    <h3>Kamera</h3><p>Seret area kosong untuk berputar (atau Q/E). Scroll atau cubit untuk zoom. Ikon kamera di bawah membuka tombol putar, zoom, dan bidik; tombol bidik (atau R) mengembalikan pandangan. Seret ke arah atas untuk mendongak melihat lantai 2, atap, dan gedung-gedung di luar.</p>`, void 0, true);
    }
    slider(k, label, min, max, step) {
      const v = +this.game.settings[k], f = (v - min) / (max - min) * 100;
      return `<label class="field"><span>${label}</span><input type="range" id="s-${k}" data-s="${k}" min="${min}" max="${max}" step="${step}" value="${v}" style="--f:${f}%"><output id="o-${k}">${this.fmt(v)}</output></label>`;
    }
    fmt(v) {
      return Math.round(v * 100) + "%";
    }
    seg(k, val, opts, label) {
      return `<div class="seg" role="group" aria-label="${label}">${opts.map(([v, t]) => `<button data-a="set" data-v="${k}:${v}" class="${v === val ? "on" : ""}" aria-pressed="${v === val}">${t}</button>`).join("")}</div>`;
    }
    choice(k, label, val, opts, note = "") {
      return `<div class="choice"><span>${label}</span>${this.seg(k, val, opts, label)}${note ? `<small>${note}</small>` : ""}</div>`;
    }
    tab = "audio";
    camOpen = false;
    switch(k, label, note = "") {
      return `<label class="switch"><span>${label}${note ? `<small>${note}</small>` : ""}</span><input type="checkbox" id="s-${k}" data-s="${k}" ${this.game.settings[k] ? "checked" : ""}></label>`;
    }
    settingsBody() {
      const s = this.game.settings, a = this.game.audio, group = (...rows) => `<div class="group">${rows.join("")}</div>`;
      const pages = {
        audio: () => group(this.slider("master", "Volume utama", 0, 1, 0.05), this.slider("music", "Musik", 0, 1, 0.05), this.slider("sfx", "Efek suara", 0, 1, 0.05), this.switch("muted", "Senyapkan semua")) + group(`<div class="player"><div><small>Sedang diputar</small><b>${TRACKS[a.track].title}</b></div><button data-a="next">Lagu berikutnya</button></div>`),
        camera: () => group(this.slider("camSens", "Sensitivitas putar", 0.3, 2.5, 0.1), this.slider("zoomSens", "Sensitivitas zoom", 0.3, 2.5, 0.1), this.slider("zoom", "Jarak pandang", 0.7, 1.6, 0.05)) + group(this.switch("invertY", "Balik arah atas-bawah")),
        control: () => group(this.choice("interaction", "Cara mengambil balok", s.interaction, [["drag", "Mouse Drag"], ["click", "Click Controls"]], "Sentil bisa dipakai pada keduanya lewat tombol Sentil atau F.")),
        video: () => group(this.choice("weather", "Cuaca di luar", s.weather, [["auto", "Acak"], ["clear", "Panas"], ["rain", "Hujan"], ["snow", "Salju"], ["autumn", "Gugur"]]), this.choice("quality", "Kualitas grafis", s.quality, [["low", "Rendah"], ["medium", "Sedang"], ["high", "Tinggi"]], "Rendah tanpa bayangan. Tinggi menambah ambient occlusion dan depth of field.")) + (document.fullscreenEnabled ? '<button class="block" data-a="fullscreen">Layar penuh</button>' : ""),
        hud: () => group(this.switch("hudFull", "Info lengkap saat bermain", "Daftar pemain penuh dan nomor giliran."), this.switch("tips", "Petunjuk kontrol", "Muncul sebentar lalu hilang sendiri."), this.switch("camButtons", "Tombol kamera selalu tampil", "Kalau mati, buka lewat ikon kamera."))
      };
      const tabs = [["audio", "Suara", "sound"], ["camera", "Kamera", "cam"], ["control", "Kontrol", "hand"], ["video", "Grafis", "image"], ["hud", "Layar", "eye"]];
      return `<div class="tabs" role="tablist">${tabs.map(([k, t, i]) => `<button role="tab" data-a="tab" data-v="${k}" aria-selected="${this.tab === k}">${icon(i)}<span>${t}</span></button>`).join("")}</div><div class="tabpage">${pages[this.tab]()}</div>`;
    }
    v_settings() {
      return this.panel("Settings", this.settingsBody(), '<button class="ghost" data-a="reset">Kembalikan bawaan</button><button class="primary" data-a="back">Selesai</button>');
    }
    v_setup() {
      const c = this.config, n = c.players.length;
      const mode = (v, t, d) => `<button class="mode ${c.mode === v ? "on" : ""}" data-a="mode" data-v="${v}" aria-pressed="${c.mode === v}"><b>${t}</b><small>${d}</small></button>`;
      const rows = c.players.map((p, i) => `<li>
      <span class="seat">${i + 1}</span>
      <input id="n-${i}" data-name="${i}" maxlength="14" value="${esc(p.name)}" aria-label="Nama pemain ${i + 1}">
      ${p.isBot ? this.seg("seat" + i, p.difficulty, DIFFS.map((d) => [d, BOT[d].label]), "Kesulitan " + esc(p.name)) : '<span class="you">Kamu yang main</span>'}
      <span class="order"><button data-a="move" data-v="${i},-1" aria-label="Naikkan urutan" ${i === 0 ? "disabled" : ""}>▴</button><button data-a="move" data-v="${i},1" aria-label="Turunkan urutan" ${i === n - 1 ? "disabled" : ""}>▾</button></span></li>`).join("");
      return this.panel(
        "Atur permainan",
        `
      <div class="modes">${mode("classic", "Classic", "Ambil balok mana pun yang boleh")}${mode("number", "Number Challenge", "Dadu menentukan balok")}</div>
      <div class="line"><h3>Pemain</h3><div class="stepper"><button data-a="count" data-v="-1" aria-label="Kurangi bot" ${n <= 2 ? "disabled" : ""}>−</button><b>${n} pemain, ${n - 1} bot</b><button data-a="count" data-v="1" aria-label="Tambah bot" ${n >= 8 ? "disabled" : ""}>+</button></div></div>
      <ol class="seats">${rows}</ol>
      <div class="line"><span>Samakan semua bot</span><div class="seg">${DIFFS.map((d) => `<button data-a="alld" data-v="${d}">${BOT[d].label}</button>`).join("")}</div></div>
      ${this.choice("turnTimer", "Waktu per giliran", String(c.turnTimer), [["0", "Bebas"], ["30", "30 d"], ["60", "60 d"], ["90", "90 d"], ["120", "120 d"]])}
      <p class="hint">Suara, kamera, dan kontrol ada di <button class="link" data-a="open" data-v="settings">Settings</button>.</p>`,
        '<button data-a="back">Kembali</button><button class="primary" data-a="start">Mulai bermain</button>',
        true
      );
    }
    v_pause() {
      const g = this.game, t = g.turns, role = g.net.role;
      return this.panel(role ? "Menu" : "Jeda", `<p class="sub">${g.config.mode === "number" ? "Number Challenge" : "Classic Mode"}, giliran ke-${t.turnNo}, ${t.history.length} balok dipindah. ${role ? `Room ${g.net.code}. Permainan tetap berjalan.` : "Waktu berhenti."}</p>
      <button class="primary block big" data-a="resume">Lanjutkan</button>
      <div class="grid2"><button data-a="open" data-v="settings">Settings</button><button data-a="open" data-v="how">How to Play</button>
      ${!role ? '<button data-a="rematch">Mulai ulang</button>' : role === "host" ? '<button data-a="tolobby">Kembali ke room</button>' : ""}
      <button data-a="askexit">${role ? "Keluar room" : "Keluar ke menu"}</button></div>`, "");
    }
    v_confirm() {
      const role = this.game.net.role;
      return this.panel(role ? "Keluar room?" : "Keluar permainan?", `<p>${role === "host" ? "Kamu host: room ditutup dan semua pemain terputus." : role ? "Kursimu akan diteruskan oleh bot." : "Menara saat ini akan hilang."}</p>`, '<button data-a="resume">Batal</button><button class="primary" data-a="exit">Keluar</button>');
    }
    v_result() {
      const r = this.game.result, t = this.game.turns, win = t.players[r.ranking[0]], lose = t.players[r.loser];
      const total = t.players.reduce((a, p) => a + p.blocksPlaced, 0);
      const net = this.game.net.role, me = net ? this.game.localSeat : t.players.findIndex((p) => !p.isBot);
      const title = !net ? lose.isBot ? win.isBot ? "Menara roboh!" : "Kamu menang!" : "Kamu kalah" : r.loser === me ? "Kamu kalah" : r.ranking[0] === me ? "Kamu menang!" : "Menara roboh!";
      return this.panel(
        title,
        `
      <p><b>${esc(lose.name)}</b> merobohkan menara. ${esc(r.reason)}.</p><p class="winner">Juara: <b>${esc(win.name)}</b></p>
      <table><tr><th>#</th><th>Pemain</th><th>Balok</th><th>Rata-rata</th></tr>${r.ranking.map((i, k) => {
          const p = t.players[i];
          return `<tr class="${i === me ? "me" : ""}"><td>${k + 1}</td><td>${esc(p.name)}${p.isBot ? ` <small>${BOT[p.difficulty].label}</small>` : ""}${i === r.loser ? " (penjatuh)" : ""}</td><td>${p.blocksPlaced}</td><td>${p.turns ? (p.totalTime / p.turns).toFixed(1) + " d" : "–"}</td></tr>`;
        }).join("")}</table>
      <div class="stats"><div><b>${r.turns}</b>giliran selesai</div><div><b>${total}</b>balok dipindah</div><div><b>${this.game.bm.layers.filter((l) => l.some((x) => x !== null)).length}</b>lantai tercapai</div><div><b>${Math.floor(r.duration / 60)}:${String(Math.floor(r.duration % 60)).padStart(2, "0")}</b>durasi</div></div>`,
        !net ? '<button class="primary" data-a="rematch">Rematch</button><button data-a="settingsChange">Change Settings</button><button data-a="exit">Main Menu</button>' : net === "host" ? '<button class="primary" data-a="mpstart">Rematch</button><button data-a="tolobby">Kembali ke room</button><button data-a="exit">Tutup room</button>' : '<button disabled>Menunggu host</button><button data-a="exit">Keluar room</button>'
      );
    }
    // ───── aksi ─────
    start() {
      const c = this.config;
      c.players.forEach((p, i) => {
        p.name = p.name.trim() || (p.isBot ? BOT_NAMES[i % 7] : "Kamu");
      });
      const seen = /* @__PURE__ */ new Set();
      c.players.forEach((p) => {
        let n = p.name, k = 2;
        while (seen.has(n.toLowerCase())) n = `${p.name} ${k++}`;
        p.name = n;
        seen.add(n.toLowerCase());
      });
      save("wt-config", c);
      this.stack = [];
      this.game.start(c);
      this.show("game");
    }
    action(a, v) {
      const g = this.game, c = this.config;
      if (a === "play") this.start();
      else if (a === "open") this.show(v, true);
      else if (a === "back") this.back();
      else if (a === "start") this.start();
      else if (a === "mode") {
        c.mode = v;
        this.rerender();
      } else if (a === "count") {
        if (+v > 0 && c.players.length < 8) {
          const used = c.players.map((p) => p.name);
          c.players.push({ name: BOT_NAMES.find((n) => !used.includes(n)) || "Bot", isBot: true, difficulty: "normal" });
        }
        if (+v < 0 && c.players.length > 2) {
          const i = c.players.map((p) => p.isBot).lastIndexOf(true);
          c.players.splice(i, 1);
        }
        this.rerender();
      } else if (a === "tab") {
        this.tab = v;
        this.rerender();
      } else if (a === "cam") {
        this.camOpen = !this.camOpen;
        this.lastHud = "";
      } else if (a === "reset") {
        Object.assign(g.settings, DEFAULTS);
        save("wt-settings", g.settings);
        g.audio.apply();
        g.applyQuality();
        g.env.scenery.weather.set(g.settings.weather);
        this.rerender();
      } else if (a === "next") {
        g.audio.playTrack(g.audio.track + 1);
        this.rerender();
      } else if (a === "create") void this.connect("create");
      else if (a === "join") void this.connect("join");
      else if (a === "leave") {
        g.net.leave();
        this.stack = ["menu"];
        this.netError = "";
        this.show("multi");
      } else if (a === "addbot") g.net.addBot();
      else if (a === "botdiff") g.net.cycleBot(v);
      else if (a === "kick") g.net.kick(v);
      else if (a === "mpstart") g.net.start();
      else if (a === "tolobby") g.net.backToLobby();
      else if (a === "copycode") this.copy(g.net.code);
      else if (a === "copylink") this.copy(`${location.origin}${location.pathname}?room=${g.net.code}`);
      else if (a === "tool") this.input.setTool(v);
      else if (a === "set") {
        const [k, val] = v.split(":");
        if (k === "mpmode") {
          g.net.setMode(val);
          return;
        }
        if (k === "mptimer") {
          g.net.setTimer(+val);
          return;
        }
        if (k === "turnTimer") c.turnTimer = +val;
        else if (k.startsWith("seat")) c.players[+k.slice(4)].difficulty = val;
        else {
          g.settings[k] = val;
          save("wt-settings", g.settings);
          if (k === "quality") g.applyQuality();
          if (k === "weather") g.env.scenery.weather.set(g.settings.weather);
        }
        this.rerender();
      } else if (a === "alld") {
        c.players.forEach((p) => {
          if (p.isBot) p.difficulty = v;
        });
        this.rerender();
      } else if (a === "move") {
        const [i, d] = v.split(",").map(Number);
        [c.players[i], c.players[i + d]] = [c.players[i + d], c.players[i]];
        this.rerender();
      } else if (a === "fullscreen") {
        try {
          (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {
          });
        } catch {
        }
      } else if (a === "pause") {
        this.stack = [];
        this.show("pause");
      } else if (a === "gsettings") {
        this.stack = ["game"];
        this.show("settings");
      } else if (a === "askexit") {
        this.stack = [];
        this.show("confirm");
      } else if (a === "resume") {
        this.stack = [];
        this.show("game");
      } else if (a === "rematch") {
        this.stack = [];
        g.start(g.config);
        this.show("game");
      } else if (a === "exit") {
        this.stack = [];
        g.net.leave();
        g.showcase();
        this.show("menu");
      } else if (a === "settingsChange") {
        g.showcase();
        this.stack = ["menu"];
        this.show("setup");
      } else if (a === "roll") g.humanRoll();
      else if (a === "place") g.placeAt(+v);
      else if (a === "letgo") g.letGo();
      else if (a === "cancel") {
        if (!g.committed && g.myTurn) g.cancelPick();
      } else if (a === "method") {
        g.settings.interaction = g.settings.interaction === "drag" ? "click" : "drag";
        save("wt-settings", g.settings);
        this.lastHud = "";
      } else if (a === "rot") g.camera.yaw += +v * 0.4;
      else if (a === "recenter") g.camera.recenter();
      else if (a === "zoom") g.camera.addZoom(+v * 140);
      else if (a === "mute") {
        g.settings.muted = !g.settings.muted;
        g.audio.apply();
        save("wt-settings", g.settings);
        this.lastHud = "";
      }
      this.sync();
    }
    rerender() {
      const b = this.$("overlay").querySelector(".body");
      const y = b?.scrollTop ?? 0;
      this.show(this.screen);
      const n = this.$("overlay").querySelector(".body");
      if (n) n.scrollTop = y;
    }
    onInput(el) {
      const g = this.game, c = this.config;
      if (el.dataset.lock !== void 0) {
        if (g.net.lobby.locked !== el.checked) g.net.setLock(el.checked);
        return;
      }
      if (el.id === "mp-name") this.nick = el.value;
      else if (el.id === "mp-code") this.joinCode = cleanCode(el.value);
      else if (el.id === "mp-join-pass") this.joinPass = el.value;
      else if (el.id === "mp-host-pass") this.hostPass = el.value;
      if (el.id.startsWith("mp-")) return;
      if (el.dataset.name !== void 0) c.players[+el.dataset.name].name = el.value;
      else if (el.dataset.s) {
        const k = el.dataset.s;
        const s = g.settings;
        s[k] = el.type === "checkbox" ? el.checked : el.type === "range" ? +el.value : el.value;
        if (el.type === "range") {
          this.$("o-" + k).textContent = this.fmt(+el.value);
          el.style.setProperty("--f", (+el.value - +el.min) / (+el.max - +el.min) * 100 + "%");
        }
        g.audio.apply();
        save("wt-settings", g.settings);
      }
    }
    // ───── HUD ─────
    set(id, html) {
      const e = this.$(id);
      if (e.dataset.h !== html) {
        e.dataset.h = html;
        e.innerHTML = html;
      }
    }
    sync() {
      const g = this.game;
      this.$("dice").hidden = g.inMenu || g.config?.mode !== "number" || this.screen !== "game";
      if (g.inMenu || !g.turns) return;
      if (g.phase === "over" && g.result && this.screen === "game") {
        this.show("result");
        return;
      }
      const t = g.turns, cur = t.current, mine = g.myTurn && this.screen === "game", myName = g.online ? t.index === g.localSeat : !cur.isBot;
      const S = g.settings, hud = this.$("hud");
      hud.classList.toggle("full", S.hudFull);
      this.set("info", `<b>${g.config.mode === "number" ? "Number Challenge" : "Classic Mode"}</b><span>Giliran ke-${t.turnNo}, ${t.history.length} balok dipindah</span>`);
      this.set("players", t.players.map((p, i) => {
        const st = g.phase === "collapse" || g.phase === "over" ? g.message.endsWith(p.name) ? "Merobohkan" : "Selamat" : i === t.index ? g.thinking ? "Berpikir…" : "Bermain" : i === (t.index + 1) % t.players.length ? "Berikutnya" : "Menunggu";
        return `<li class="${i === t.index ? "on" : ""}" title="${esc(p.name)}, ${p.blocksPlaced} balok"><i>${i + 1}</i><span><b>${esc(p.name)}</b><small>${p.isBot ? "Bot " + BOT[p.difficulty].label : g.online && i === g.localSeat ? "Kamu" : "Manusia"} · ${p.blocksPlaced} balok</small></span><em>${st}</em></li>`;
      }).join(""));
      const timer = g.config.turnTimer && !cur.isBot && (g.humanTurn || g.online || g.timeLeft > 0.5) && g.timeLeft > 0 ? Math.max(0, Math.ceil(g.timeLeft)) : null;
      const quiet = g.message === "Pilih satu balok";
      this.set("turn", `<b>${myName ? "Giliranmu" : esc(cur.name)}</b>${timer === null ? "" : `<span class="${timer <= 10 ? "low" : ""}">${timer} dtk</span>`}${quiet ? "" : `<p>${esc(g.message)}</p>`}`);
      let tip = "", btn = "";
      const drag = g.settings.interaction === "drag";
      if (!myName) tip = "Perhatikan menaranya. Kamera tetap bisa diputar.";
      else if (mine && g.phase === "dice") {
        btn = '<button class="primary" data-a="roll">Lempar dadu</button>';
      } else if (mine && this.input.tool === "flick" && (g.phase === "pick" || g.phase === "pull")) {
        tip = g.phase === "pull" && g.dragged() > 0.12 ? "Menara ikut bergeser. Coba balok lain atau sentil lebih kuat." : "Tekan ujung balok, tahan untuk mengisi daya, lalu lepas.";
        if (g.phase === "pull" && !g.committed) btn = '<button data-a="cancel">Pilih balok lain</button>';
      } else if (mine && g.phase === "pick") tip = drag ? "Tahan balok lalu seret perlahan searah panjangnya." : "Klik balok yang ingin diambil.";
      else if (mine && g.phase === "pull") {
        if (drag) tip = "Tarik perlahan. Lepas untuk membiarkan fisika bekerja.";
        else {
          tip = "Tahan tombol arah untuk menggeser.";
          btn = `<button data-hold="-1">${this.input.dirLabel(-1)}</button><button data-hold="1">${this.input.dirLabel(1)}</button><button data-a="letgo">Lepaskan</button>`;
        }
        if (!g.committed) btn += '<button data-a="cancel">Pilih balok lain</button>';
        if (g.dragged() > 0.12) tip = "Balok ini seret, menara ikut terseret. Dorong kembali dan coba balok lain.";
      } else if (mine && g.phase === "place") {
        tip = drag ? "Seret balok ke slot bercahaya, atau klik slotnya." : "Pilih posisi di puncak.";
        btn = g.slots.map((s, i) => `<button class="primary" data-a="place" data-v="${i}">${i + 1}. ${this.slotLabel(i)}</button>`).join("");
      }
      const fl = this.input.tool === "flick";
      const tools = mine && (g.phase === "pick" || g.phase === "pull") ? `<div class="seg toolseg" role="group" aria-label="Alat"><button data-a="tool" data-v="pull" class="${fl ? "" : "on"}">Tarik</button><button data-a="tool" data-v="flick" class="${fl ? "on" : ""}">Sentil</button></div>` : "";
      const warn = /ikut (ber|ter)/.test(tip);
      this.set("actions", `${tip && (warn || S.tips) ? `<p class="${warn ? "warn" : "tip"}">${tip}</p>` : ""}${btn ? `<div class="row">${btn}</div>` : ""}`);
      this.set("tools", `<button data-a="pause" aria-label="Pause" title="Jeda dan menu">${icon("pause")}</button><button data-a="mute" aria-label="Senyapkan">${icon(g.settings.muted ? "mute" : "sound")}</button>`);
      const camOn = S.camButtons || this.camOpen;
      hud.classList.toggle("camopen", camOn);
      const btnI = (a, v, label, i) => `<button data-a="${a}" data-v="${v}" aria-label="${label}" title="${label}">${icon(i)}</button>`;
      this.set("view", `${camOn ? `<div class="camrow">${btnI("rot", "-1", "Putar kiri", "left")}${btnI("zoom", "-1", "Perbesar", "plus")}${btnI("zoom", "1", "Perkecil", "minus")}${btnI("rot", "1", "Putar kanan", "right")}${btnI("recenter", "", "Pandangan awal (R)", "center")}</div>` : ""}${tools}${S.camButtons ? "" : `<button class="round ${this.camOpen ? "on" : ""}" data-a="cam" aria-label="Tombol kamera" aria-expanded="${this.camOpen}">${icon("cam")}</button>`}`);
    }
    /** Nama slot dilihat dari kursi pemain. */
    slotLabel(i) {
      const g = this.game, s = g.slots[i];
      if (s.slot === 1) return "Tengah";
      const side = [Math.sin(s.yaw) * (s.slot - 1), Math.cos(s.yaw) * (s.slot - 1)], yaw = g.camera.yaw;
      const right = side[0] * Math.cos(yaw) - side[1] * Math.sin(yaw), far = side[0] * Math.sin(yaw) + side[1] * Math.cos(yaw);
      return Math.abs(right) > Math.abs(far) ? right > 0 ? "Kanan" : "Kiri" : far > 0 ? "Jauh" : "Dekat";
    }
  };

  // src/main.ts
  async function boot() {
    const loading = document.getElementById("loading");
    try {
      if (!window.BABYLON || !window.HavokPhysics || !window.HAVOK_WASM_B64) throw new Error("Pustaka 3D/fisika gagal dimuat. Periksa koneksi lalu muat ulang.");
      const canvas2 = document.getElementById("scene");
      const game = new Game();
      await game.init(canvas2);
      game.dice.mount();
      const input = new InteractionManager(game, canvas2, (text, x, y) => {
        const t = document.getElementById("toast");
        t.textContent = text;
        t.style.left = Math.min(x, innerWidth - 240) + "px";
        t.style.top = y - 46 + "px";
        t.hidden = false;
        clearTimeout(t.h);
        t.h = setTimeout(() => t.hidden = true, 2200);
      });
      const ui = new UIManager(game, input);
      window.WT = { game, ui, input };
      window.claude?.hot?.snapshot?.(() => ({ config: ui.config }));
      window.claude?.hot?.ready?.((d) => {
        if (d?.config) ui.config = d.config;
      });
      loading.remove();
    } catch (e) {
      console.error(e);
      loading.innerHTML = `<div><b>Game tidak bisa dimulai</b><p>${String(e?.message || e)}</p><p>Butuh browser dengan WebGL dan WebAssembly.</p></div>`;
    }
  }
  boot();
})();
