if (!customElements.get("carousel-slider")) {
    customElements.define(
      "carousel-slider",
      /**
       * Carousel component built on top of Flickity.
       * Initializes a Flickity instance on a descendant with class containing "grid-carousel"
       * and emits a custom event on slide change.
       * @extends HTMLElement
       */
      class CarouselSlider extends HTMLElement {
        constructor() {
          super();
        }
  
        /**
         * Lifecycle hook invoked when element is attached to the DOM.
         * Locates the carousel container and initializes Flickity.
         * @returns {void}
         */
        connectedCallback() {
          this.carousel = this.querySelector('[class*="grid-carousel"]');
          this.initialize();
        }
  
        /**
         * Creates and configures a Flickity instance, wiring up slide-change events
         * to a custom document-level event `slider:slide-change`.
         * @returns {void}
         */
        initialize() {
          const autoplayEnabled = false;
          const autoPlaySpeed = 1000;
  
          // Flickity doesn't work with flex containers, so
          // to avoid flash of unstyled content and page jump, style the container
          // as block just before initialization. On mobile where the carousel
          // is converted to simple scroller we swap this to display: flex !important
          // using CSS.
          this.carousel.style.display = "block";
          this.flickity = new Flickity(this.carousel, {
            autoPlay: autoplayEnabled ? autoPlaySpeed : false,
            cellAlign: "left",
            groupCells: true,
            contain: true,
            resize: true,
            draggable: true,
            prevNextButtons: false,
            fade: false,
            cellSelector: ".grid-item",
            initialIndex: 0,
            pageDots: true,
            wrapAround: false,
            accessibility: false,
            watchCSS: true,
          });
  
          this.flickity.on("change", (index) => {
            const event = new CustomEvent("slider:slide-change", {
              detail: {
                id: this.getAttribute("id"),
                index,
              },
            });
            document.dispatchEvent(event);
          });
        }
      },
    );
  }
  
  if (!customElements.get("carousel-navigation")) {
    customElements.define(
      "carousel-navigation",
      /**
       * Navigation control for a sibling/paired `carousel-slider` element.
       * Binds previous/next buttons and manages their disabled state based on
       * the Flickity instance selection.
       * @extends HTMLElement
       */
      class CarouselNavigation extends HTMLElement {
        constructor() {
          super();
        }
  
        /**
         * Lifecycle hook to set up the navigation controls.
         * @returns {void}
         */
        connectedCallback() {
          this.init();
        }
  
        /**
         * Attempts to bind to a target carousel by ID and wire up navigation.
         * Retries a few times if the carousel is not yet initialized.
         * @param {number} [retry=1] Current retry attempt
         * @param {number} [maxRetry=3] Maximum retries before giving up
         * @returns {void}
         */
        init(retry = 1, maxRetry = 3) {
          if (retry === maxRetry) {
            return;
          }
  
          const id = this.getAttribute("for");
          this.carouselComponent = document.querySelector(`#${id}`);
          this.wrap = this.dataset.wrap === "true";
  
          if (!this.carouselComponent || !this.carouselComponent.flickity) {
            setTimeout(() => {
              this.init(retry + 1);
            }, 350);
            return;
          }
  
          this.flickity = this.carouselComponent.flickity;
          this.buttonPrev = this.querySelector(".js-prev");
          this.buttonNext = this.querySelector(".js-next");
  
          this.buttonPrev.addEventListener("click", (event) => {
            event.preventDefault();
            this.flickity.previous();
          });
  
          this.buttonNext.addEventListener("click", (event) => {
            event.preventDefault();
            this.flickity.next();
          });
  
          this.flickity.on("select", () => {
            if (this.wrap) {
              return;
            }
  
            this.enableButton(this.buttonPrev);
            this.enableButton(this.buttonNext);
  
            if (!this.flickity.slides[this.flickity.selectedIndex - 1]) {
              this.disableButton(this.buttonPrev);
            } else if (!this.flickity.slides[this.flickity.selectedIndex + 1]) {
              this.disableButton(this.buttonNext);
            }
          });
        }
  
        /**
         * Enables a navigation button for interaction.
         * @param {HTMLElement} button Button element to enable
         * @returns {void}
         */
        enableButton(button) {
          button.classList.remove("pill-nav-item-disabled");
          button.classList.remove("focus-none");
          button.setAttribute("aria-disabled", "false");
        }
  
        /**
         * Disables a navigation button from interaction.
         * @param {HTMLElement} button Button element to disable
         * @returns {void}
         */
        disableButton(button) {
          button.classList.add("pill-nav-item-disabled");
          button.classList.add("focus-none");
          button.setAttribute("aria-disabled", "true");
        }
      },
    );
  }
  