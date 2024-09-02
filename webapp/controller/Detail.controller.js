sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel"
], function (Controller,JSONModel) {
	"use strict";

	return Controller.extend("com.adlsa.lms.certificate.report.controller.Detail", {
		onInit: function () {
			this.oOwnerComponent = this.getOwnerComponent();

			this.oRouter = this.oOwnerComponent.getRouter();
			this.oModel = this.oOwnerComponent.getModel();
			var oViewModel = this._setDetailView();
            this.getView().setModel(oViewModel, "detailView");
			this.oRouter.getRoute("Detail").attachPatternMatched(this._onDetailPageNavigation, this);
			
		},
		_setDetailView: function () {
			return new JSONModel({
				busy: false
			});
		},	

		_onDetailPageNavigation: function (oEvent) {
			this.getOwnerComponent().getModel("layoutModel").setProperty("/IsAppBusy", false);
                this.getOwnerComponent().getModel("layoutModel").updateBindings();
                var oArgment = oEvent.getParameter("arguments"),
                    detailView = this.getView().getModel("detailView");
                detailView.setProperty("/sInstance", oArgment.InstanceID);
                detailView.setProperty("/SAP__Origin", oArgment.SAP__Origin);
                detailView.setProperty("/contextPath", oArgment.contextPath);
				this._bindView(oEvent, detailView);
			
		},
		_bindView: function (oEvent, oViewModel) {

			var sPath = this.getView().getModel().createKey("/EmpRequestSet", {
				WiId: oViewModel.getData().sInstance.replace(":", "")

			});

			oViewModel.setProperty("/busy", true);
			
			this.getView().bindElement({
				path: sPath,
				events: {
					change: function (oEvent) {


					}.bind(this),
					dataReceived: function (oResponse) {

						this.getView().getModel("detailView").setProperty("/busy", false);
						
					}.bind(this)
				}

			});

		},
		onEditToggleButtonPress: function() {
			var oObjectPage = this.getView().byId("ObjectPageLayout"),
				bCurrentShowFooterState = oObjectPage.getShowFooter();

			oObjectPage.setShowFooter(!bCurrentShowFooterState);
		},
		onSubmitChanges: function (oContext, ApplyRules) {
                
			if (this.getView().getModel().hasPendingChanges()) {
				this.getView().getModel("detailView").setProperty("/busy", true);
				this.getView().getModel().submitChanges({

					success: function (oResponse) {
						this.getView().getModel("detailView").setProperty("/busy", false);
						if(oResponse.__batchResponses[0].message){
							var oError = {};
						oError.responseText = oResponse.__batchResponses[0].response.body;
						this._handleError(oError);
						}
					}.bind(this),
					error: this._handleError.bind(this)

				});
			}

		},
		_handleError: function (oError) {
			// this.getView().getModel("detailView").setProperty("/busy", false);
			this.getOwnerComponent().getModel("layoutModel").setProperty("/IsAppBusy", false);

			//MessageBox.error(JSON.parse(oError.responseText).error.message.value);
			this.getView().getModel("detailView").updateBindings(true);
			var msg;
			this.sPartialMessage = "";
			if (oError.responseText.indexOf("<?xml") > -1) {
				msg = jQuery.parseXML(oError.responseText).getElementsByTagName("message").item(0).textContent;
			} else {
				var sLength = JSON.parse(oError.responseText).error.innererror.errordetails.length;
				if (sLength) {
					JSON.parse(oError.responseText).error.innererror.errordetails.forEach(function (oValue) {
						this.sPartialMessage = this.sPartialMessage + oValue.message + "\n";
					}.bind(this));
					msg = this.sPartialMessage;
				} else {
					msg = JSON.parse(oError.responseText).error.message.value
				}
			}
			MessageBox.error(msg);

		},
		onURLPress: function (oEvent) {
                var oBindingContext = oEvent.getSource().getBindingContext().getObject();
                if (oBindingContext.AttId) {
                    var sPath = "/sap/opu/odata/sap/ZLMS_EXT_COURSE_SRV" + oEvent.getSource().getBindingContext().getPath() + "/$value";
                    // var fileContent = "data:" + oBindingContext.Mimetype + ";base64," + (oBindingContext.Afile);
                    var win = window.open();
                    win.document.write('<iframe src="' + sPath +
                        '" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>'
                    );
                    win.onload = jQuery.proxy(function () {
                        win.document.title = oBindingContext.Filename;
                    });    
                }    
        },
		onExit: function () {
			this.oRouter.getRoute("Main").detachPatternMatched(this._onProductMatched, this);
			this.oRouter.getRoute("Detail").detachPatternMatched(this._onProductMatched, this);
		}
	});
});
