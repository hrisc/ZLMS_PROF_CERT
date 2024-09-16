sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"sap/ui/model/Sorter",
	"sap/m/MessageBox",
	"sap/ui/core/Core"
], function (JSONModel, Controller, Filter, FilterOperator, Sorter, MessageBox, Core) {
	"use strict";

	return Controller.extend("com.adlsa.lms.certificate.report.controller.Create", {
		onInit: function () {
			this.oOwnerComponent = this.getOwnerComponent();
			this.oRouter = this.oOwnerComponent.getRouter();
			this.oModel = this.oOwnerComponent.getModel();
			this._setViewModel();
			this.oRouter.getRoute("Main").attachPatternMatched(this._onCreatePageNavigation, this);
			this.oRouter.getRoute("Create").attachPatternMatched(this._onCreatePageNavigation, this);
			var oMessageManager = Core.getMessageManager();

			this.getView().setModel(oMessageManager.getMessageModel(), "message");
			oMessageManager.registerObject(this.getView(), true);

		},
		onAfterRendering: function () {
                this.si18n = this.getView().getModel("i18n").getResourceBundle();
        },
		_setViewModel: function () {
			this.oAttachmentModel = {
				toItems: []
			};
			var oAttachmentModel = new JSONModel(),
				oEmployeeModel = new JSONModel();
			this.getView().setModel(oEmployeeModel, "oEmployeeModel");
			oEmployeeModel.setDefaultBindingMode(sap.ui.model.BindingMode.TwoWay)
			this._getEmployeeRequest(this.getView().getModel("oEmployeeModel"), this.getOwnerComponent().getModel()).then(function (oResponse) {
				this.oEmployeeData = oResponse;
				this.getOwnerComponent().getModel("layoutModel").setProperty("/IsAppBusy", false);
				this.getView().getModel("oEmployeeModel").setData(this.oEmployeeData);
			}.bind(this)).catch(function (oError) {
				this.getOwnerComponent().getModel("layoutModel").setProperty("/IsAppBusy", false);
			});
			oAttachmentModel.setData(this.oAttachmentModel);
			this.getView().setModel(this._setDetailView(), "detailView");
			//this.getView().setModel(this.createEmployeeEntry(), "oEmployeeModel");
			this.getView().setModel(oAttachmentModel, "oEmployeeAttachment");

		},
		_getEmployeeRequest: function (oEmployeeModel, oModel) {
			return new Promise(function (resolve, reject) {
				oModel.read("/RequestSet", {
					success: function (oResponse) {
						resolve(oResponse.results[0]);
					},
					error: function (oError) {
						reject(oError);
					}
				});
			});
		},
		_setDetailView: function () {
			return new JSONModel({
				busy: false,
				allLocationColumnVisible: true,
				HasValidity:""

			});
		},
		_onCreatePageNavigation: function (oEvent) {

		},
		onDeleteAttachment: function(oEvent){
			var sIndex = oEvent.getParameter("listItem").getBindingContextPath().substr(-1);
			this.getView().getModel("oEmployeeAttachment").getData().toItems.splice(sIndex, 1);
			this.getView().getModel("oEmployeeAttachment").updateBindings();
		},
		_setEmployeeDetailModel: function () {
			// var model = this.getView().getModel("oEmployeeAttachment");
			// var currentRows = model.getProperty("/");
			// var newRows = currentRows.concat(this.createEmployeeEntry());
			// model.setProperty("/", newRows);
			this.oAttachmentModel.push(this.createEmployeeEntry());
			this.getView().getModel("oEmployeeAttachment").updateBindings();
		},
		onAttachmentAdded: function () {
			var model = this.getView().getModel("oEmployeeAttachment");
			var currentRows = model.getProperty("/");
			var newRows = currentRows.toItems.concat(this.createAttachmentEntry());
			model.setProperty("/toItems", newRows);
			model.updateBindings();
		},
		createAttachmentEntry: function () {
			return {
				FileType: "",
				FileTypeT: "",
				ReqId: "",
				Pernr: "",
				Lrnumber: "",
				Afile: "",
				Mimetype: "",
				Filename: "",
				Qid: "",
				FileType: "",
				FileTypeT: ""
			};
		},
		createEmployeeEntry: function () {
			return new JSONModel({
				Pernr: "",
				Qid: "",
				Ename: "",
				HireDt: "",
				CertId: "",
				VendorId: "",
				CertAttainDt: "",
				ReqAmt: "",
				ValueText: "",
				TotalScore: "",
				Terms: ""
			});
		},
		onAttachmentTypeSelected: function (oEvent) {
			this.getView().getModel("oEmployeeAttachment").setProperty("/toItems/" + oEvent.getSource().getSelectedIndex() + "/FileTypeT", oEvent.getParameters().selectedItem.getBindingContext().getObject().Ddtext);

		},
		onCertificateSelected: function(oEvent){
			this.getView().byId("vendorSelectId").clearSelection();
			this.getView().byId("vendorSelectId").getBinding("items").filter(new Filter("CertId", FilterOperator.EQ, this.getView().getModel("oEmployeeModel").getProperty("/CertId")));
		},
		_ValidateInputFields: function (oEvent) {
			try {
				var that = this;
				var oView = this.getView();
				var aInputs = [
					oView.byId("CertAttainDtId"),
					oView.byId("CertValidDtId")
					
				];
				var bValidationError = false;
				jQuery.each(aInputs, function (i, oInput) {
					if (oInput.getVisible()) {
						bValidationError = that._validateInput(oInput) || bValidationError;
					}
				});
				return bValidationError;
			} catch (error) {
				MessageBox.error(error.toString());
			}
		},
		_validateInput: function (oInput) {
			var oBinding = oInput.getBinding("value");
			var sValueState = "None",
				bValidationError = false,
				sMessage = "";

			try {
				if (oInput.getVisible()) {
					switch (oBinding.getType().sName) {
						case "Date":
							if (!oInput.getDateValue()) { throw ""; }
							break;

						default:
							oBinding.getType().validateValue(oInput.getValue());
							break;
					}
				}
			} catch (oException) {
				sValueState = "Error";
				bValidationError = true;
				sMessage = oException.message;
			}

			oInput.setValueState(sValueState);
			oInput.setValueStateText(sMessage);

			return bValidationError;
		},
		_validateSelectFields: function (oEvent) {
			try {
				var that = this;
				var oView = this.getView();
				
					var aInputs = [
						oView.byId("CertSelectId"),
						oView.byId("vendorSelectId"),
						oView.byId("reqTypeSelectId"),
						oView.byId("hasValidityId")
					];
				var bValidationError = false;
				jQuery.each(aInputs, function (i, oInput) {
					if (oInput.getVisible()) {
						bValidationError = that._validateSelect(oInput) || bValidationError;
					}

				});

				return bValidationError;
			} catch (error) {
				MessageBox.error(error.toString());
			}

		},
		/**
		 * Description placeholder
		 * 
		 * @param oSelect {sap.ui.base.Event} - Object of the Selected Field
		 * 
		 * @returns
		 */
		_validateSelect: function (oSelect) {
			var oBinding = oSelect.getSelectedKey();
			var sValueState = "None",
				bValidationError = false,
				sMessage = "";

			if (oBinding === '') {
				oSelect.setValueState("Error");
				oSelect.setValueStateText("Please select Value");
				bValidationError = true;
			} else {
				oSelect.setValueState("None");
				oSelect.setValueStateText("");
				bValidationError = false;
			}
			return bValidationError;
		},
		onHasValidityChanges: function(oEvent){
			if(oEvent.getParameter("selectedItem").getKey() === "0"){
				this.getView().getModel("oEmployeeModel").setProperty("/CertValidDt", null);
			}	
		},
		onSubmitData: function (oEvent) {
			if (this._ValidateInputFields(oEvent)) {
				MessageBox.warning(this.si18n.getText("NoInputValue"));
				return;
			}
			if (this._validateSelectFields(oEvent)) {
				MessageBox.warning(this.si18n.getText("NoInputValue"));
				return;
			}
			if(!Number(this.getView().byId("ReqAmtId").getValue())){
				this.getView().byId("ReqAmtId").setValueState("Error")
				MessageBox.warning(this.si18n.getText("NoInputValue"));
				return;
			}else{
				this.getView().byId("ReqAmtId").setValueState("None")
			}
			if(!this.getView().byId("termsCheckBoxId").getSelected()){
				this.getView().byId("termsCheckBoxId").setValueState("Error")
				MessageBox.alert(this.si18n.getText("ACK_NOT_SELECTED"));
				return;
			}else{
				this.getView().byId("termsCheckBoxId").setValueState("None")
			}
			if(!this.getView().getModel("oEmployeeAttachment").getData().toItems.length){
				MessageBox.alert(this.si18n.getText("ATTACHCMENT_MANDATORY"));
				return;
			}
			this.getOwnerComponent().getModel("layoutModel").setProperty("/IsAppBusy", true);
			var oEntry = {};
			oEntry = this.getView().getModel("oEmployeeModel").getData();
			oEntry.ReqAttachSet = this.getView().getModel("oEmployeeAttachment").getData().toItems;
			delete oEntry.__metadata;
			oEntry.HasValidity = this.getView().getModel("detailView").getData().HasValidity === "1" ? true : false
			this.getView().getModel().create("/RequestSet", oEntry, {
				success: function (oResponse) {
					this.getOwnerComponent().getModel("layoutModel").setProperty("/IsAppBusy", false);
					MessageBox.success(this.si18n.getText("SUCCESS_MSG"), {
						onClose: function () {
							this.oRouter.navTo("Main");
						}.bind(this)
					});
				}.bind(this),
				error: this._handleError.bind(this)
			})

		},
		onCalendarNavigate: function(oEvent) {
			oEvent.getSource()._oCalendar.setNonWorkingDays([5, 6]);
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
		onUploadFileChanged: function (oEvent) {
			this.getOwnerComponent().getModel("layoutModel").setProperty("/IsAppBusy", true);
			var sPath = oEvent.getSource().getBindingContext("oEmployeeAttachment"),
				oFileData = oEvent.getParameter("files")[0],
				reader = new FileReader();;
			this.BASE64_MARKER = 'data:' + oEvent.getParameter("files")[0].type + ';base64,';
			reader.onloadend = function (e) {
				var base64Index = e.target.result.indexOf(this[0].BASE64_MARKER) + this[0].BASE64_MARKER.length,
					content = e.target.result.substring(base64Index);
				// this[0].getView().getModel("oEmployeeAttachment").setProperty(this[1].getPath() + "/FileType", this[2].name.split(".")[this[2].name.split(".").length - 1]);
				this[0].getView().getModel("oEmployeeAttachment").setProperty(this[1].getPath() + "/Filename", this[2].name);
				this[0].getView().getModel("oEmployeeAttachment").setProperty(this[1].getPath() + "/Mimetype", this[2].type);
				this[0].getView().getModel("oEmployeeAttachment").setProperty(this[1].getPath() + "/Afile", content);
				this[0].getView().getModel("oEmployeeAttachment").setProperty(this[1].getPath() + "/Pernr", this[0].getView().getModel("oEmployeeModel").getData().Pernr);
				this[0].getView().getModel("oEmployeeAttachment").setProperty(this[1].getPath() + "/Qid", this[0].getView().getModel("oEmployeeModel").getData().Qid);
				this[0].getOwnerComponent().getModel("layoutModel").setProperty("/IsAppBusy", false);

			}.bind([this, sPath, oFileData])
			reader.readAsDataURL(oFileData);

		},

		handleFullScreen: function () {
			var sNextLayout = this.getView().getModel("layoutModel").getProperty("/actionButtonsInfo/midColumn/fullScreen");
			this.oRouter.navTo("Create", { layout: sNextLayout });
		},

		handleExitFullScreen: function () {
			var sNextLayout = this.getView().getModel("layoutModel").getProperty("/actionButtonsInfo/midColumn/exitFullScreen");
			this.oRouter.navTo("Create", { layout: sNextLayout });
		},

		handleClose: function () {
			var sNextLayout = this.getView().getModel("layoutModel").getProperty("/actionButtonsInfo/midColumn/closeColumn");
			this.oRouter.navTo("Create", { layout: sNextLayout });
		},
		onExit: function () {
			this.oRouter.getRoute("Main").detachPatternMatched(this._onCreatePageNavigation, this);
			this.oRouter.getRoute("Create").detachPatternMatched(this._onCreatePageNavigation, this);
		}
	});
});
