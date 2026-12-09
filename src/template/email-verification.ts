import env from '../config/env';

const logoUrl = `${env.FRONTEND_WEB_URL}/img/app-logo.png`;

export const EmailVerificationTemplate = `
	<body
		style="
			margin: 0;
			padding: 0;
			font-family: Arial, Helvetica, sans-serif;
			color: #252538;
		"
	>
		<table width="100%" cellpadding="0" cellspacing="0">
			<tr>
				<td align="center">
					<table
						width="100%"
						cellpadding="0"
						cellspacing="0"
						style="max-width: 480px; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #cdcdcd;"
					>
						<!-- Header -->
						<tr>
							<td align="center" style="background-color: #000000; padding: 30px 20px">
								<img
									src="${logoUrl}"
									alt="BlissChat"
									width="65"
									style="display: block; margin-bottom: 12px"
								/>

								<h1 style="margin: 0; color: #ffffff; font-size: 26px; font-weight: bold">BlissChat</h1>

								<p style="margin: 8px 0 0; color: #e8e7ff; font-size: 13px">Stay connected, stay happy.</p>
							</td>
						</tr>

						<!-- Content -->
						<tr>
							<td style="padding: 35px 30px 20px">
								<h2 style="margin: 0 0 15px; font-size: 22px; color: #252538">Verify your email address</h2>

								<!-- OTP -->
									<div
										style="
											background-color: #f3f2ff;
											border: 1px dashed #0083d3;
											border-radius: 12px;
											padding: 22px 15px;
											text-align: center;
											margin: 25px 0;
										"
									>
										<p
											style="
												margin: 0 0 12px;
												color: #666678;
												font-size: 12px;
												font-weight: bold;
												letter-spacing: 1.5px;
											"
										>
											YOUR VERIFICATION CODE
										</p>
	
										<h1
											style="
												margin: 0;
												color: #0083d3;
												font-size: 34px;
												letter-spacing: 10px;
												font-weight: bold;
											"
										>
											{{params.otp}}
										</h1>
									</div>

								<p style="margin: 0 0 20px; font-size: 14px; line-height: 1.7; color: #666678">
									Welcome to BlissChat! We're excited to have you here. Please use the verification code above
									to verify your email address.
								</p>


								<p
									style="
										margin: 0 0 20px;
										color: #666678;
										font-size: 13px;
										line-height: 1.7;
										text-align: center;
									"
								>
									This verification code will expire in
									<strong style="color: #252538">{{params.expiryMinutes}} minutes.</strong>
								</p>

								<div style="border-top: 1px solid #eeeef3; padding-top: 20px; margin-top: 25px">
									<p style="margin: 0 0 10px; color: #777788; font-size: 12px; line-height: 1.7">
										<strong>Security notice:</strong>
										Never share this verification code with anyone. BlissChat will never ask you to share your
										OTP.
									</p>

									<p style="margin: 0; color: #777788; font-size: 12px; line-height: 1.7">
										If you didn't request this verification, you can safely ignore this email.
									</p>
								</div>
							</td>
						</tr>

						<!-- Footer -->
						<tr>
							<td
								align="center"
								style="background-color: #fafaff; padding: 22px 20px; border-top: 1px solid #eeeef3"
							>
								<p style="margin: 0 0 8px; color: #777788; font-size: 12px">
									© ${new Date().getFullYear()} BlissChat. All rights reserved.
								</p>

								<p style="margin: 0; color: #9999a8; font-size: 11px">
									This is an automated email. Please do not reply.
								</p>
							</td>
						</tr>
					</table>
				</td>
			</tr>
		</table>
	</body>
`;
