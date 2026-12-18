import{i as a,a as c,x as d}from"./lit-element-DR9D0stx.js";import{n as h,t as u}from"./property-BRFVFa-w.js";var f=Object.defineProperty,y=Object.getOwnPropertyDescriptor,s=(p,r,n,t)=>{for(var e=t>1?void 0:t?y(r,n):r,i=p.length-1,l;i>=0;i--)(l=p[i])&&(e=(t?l(r,n,e):l(e))||e);return t&&e&&f(r,n,e),e};let o=class extends c{constructor(){super(...arguments),this.panelType="login",this.handleClick=()=>{this.dispatchEvent(new CustomEvent("qd:help-open",{detail:{panelType:this.panelType},bubbles:!0,composed:!0}))}}render(){return d`
      <button class="help-icon" @click=${this.handleClick} aria-label="Help" title="Help">?</button>
    `}};o.styles=a`
    :host {
      display: inline-block;
    }

    .help-icon {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: var(--qd-color-primary, #0066cc);
      color: var(--qd-color-on-accent, white);
      font-size: 12px;
      font-weight: bold;
      font-family: var(--qd-font-family, system-ui, -apple-system, sans-serif);
      cursor: pointer;
      border: none;
      padding: 0;
      transition: background 0.15s ease;
    }

    .help-icon:hover {
      background: var(--qd-color-primary-strong, #0052a3);
    }

    .help-icon:focus {
      outline: 2px solid var(--qd-color-primary, #0066cc);
      outline-offset: 2px;
    }

    .help-icon:active {
      background: var(--qd-color-primary-strong, #004080);
    }
  `;s([h({type:String})],o.prototype,"panelType",2);o=s([u("qd-help-trigger")],o);
